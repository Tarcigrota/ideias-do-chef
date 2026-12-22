import { Recipe, DayOfWeek } from '../types';
import { supabase, getCurrentUserId, isSupabaseConfigured } from '../lib/supabase';
import { supabaseStorage } from './supabaseStorage';

export type MealPlanIdState = Record<DayOfWeek, string | null>;

export interface ShoppingItemState {
  id: string;
  name: string;
  quantity: string;
  amount?: string;
  source: 'recipe' | 'manual';
  checked: boolean;
}

export interface AppStoredState {
  version: number;
  ingredients: string;
  currentSearchQuery: string;
  recipes: Recipe[];
  activeGenerationRecipeIds?: string[];
  hasGenerated: boolean;
  favorites: string[]; // recipe IDs
  mealPlan: MealPlanIdState; // DayOfWeek -> recipeId | null
  manualShoppingItems: ShoppingItemState[];
  checkedShoppingKeys: string[];
  clearedShoppingKeys: string[];
  updatedAt: number;
}

const STORAGE_KEY_BASE = 'ideias_chef_app_state_v1';

// Legacy keys for seamless migration if present
const LEGACY_KEYS = {
  weeklyPlan: 'ideias_chef_weekly_plan',
  favorites: 'ideias_chef_favorites',
  manualShopping: 'ideias_chef_manual_shopping',
  checkedShopping: 'ideias_chef_checked_shopping',
  clearedShopping: 'ideias_chef_cleared_shopping',
};

export const emptyMealPlanIdState: MealPlanIdState = {
  segunda: null,
  terca: null,
  quarta: null,
  quinta: null,
  sexta: null,
  sabado: null,
  domingo: null,
};

type SyncErrorListener = (message: string) => void;

/**
 * Storage Service
 * Handles persistence with Supabase as primary source when connected/authenticated,
 * and localStorage as instant cache and offline/unauthenticated fallback.
 */
class StorageManager {
  private inMemoryCache: Map<string, AppStoredState> = new Map();
  private syncErrorListeners: Set<SyncErrorListener> = new Set();

  public onSyncError(listener: SyncErrorListener): () => void {
    this.syncErrorListeners.add(listener);
    return () => this.syncErrorListeners.delete(listener);
  }

  private notifySyncError(): void {
    const msg =
      'Não conseguimos salvar suas alterações agora. Elas ficarão salvas neste dispositivo e serão sincronizadas quando possível.';
    this.syncErrorListeners.forEach((listener) => {
      try {
        listener(msg);
      } catch (err) {
        console.error('Error in sync error listener:', err);
      }
    });
  }

  private getStorageKey(userId?: string | null): string {
    return userId ? `${STORAGE_KEY_BASE}_${userId}` : STORAGE_KEY_BASE;
  }

  /**
   * Synchronous load from localStorage for instant initial render
   */
  load(userId?: string | null): AppStoredState | null {
    const key = this.getStorageKey(userId);
    if (this.inMemoryCache.has(key)) {
      return this.inMemoryCache.get(key)!;
    }

    try {
      const raw = localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw) as AppStoredState;
        this.inMemoryCache.set(key, parsed);
        return parsed;
      }

      // Check legacy migration if exists and no user-specific key yet
      if (!userId) {
        const legacyFavorites = localStorage.getItem(LEGACY_KEYS.favorites);
        const legacyWeeklyPlan = localStorage.getItem(LEGACY_KEYS.weeklyPlan);
        const legacyManual = localStorage.getItem(LEGACY_KEYS.manualShopping);

        if (legacyFavorites || legacyWeeklyPlan || legacyManual) {
          const migratedMealPlan: MealPlanIdState = { ...emptyMealPlanIdState };
          const migratedRecipes: Recipe[] = [];

          if (legacyWeeklyPlan) {
            try {
              const parsedPlan = JSON.parse(legacyWeeklyPlan) as Record<DayOfWeek, Recipe[]>;
              Object.entries(parsedPlan).forEach(([day, list]) => {
                if (Array.isArray(list) && list.length > 0 && list[0]) {
                  const rec = list[0];
                  migratedMealPlan[day as DayOfWeek] = rec.id;
                  migratedRecipes.push(rec);
                }
              });
            } catch {}
          }

          let favorites: string[] = [];
          if (legacyFavorites) {
            try {
              favorites = JSON.parse(legacyFavorites);
            } catch {}
          }

          let manualItems: ShoppingItemState[] = [];
          if (legacyManual) {
            try {
              const rawManual = JSON.parse(legacyManual);
              manualItems = rawManual.map((m: any) => ({
                id: m.id,
                name: m.name,
                quantity: m.amount || m.quantity || '1 un',
                amount: m.amount || m.quantity || '1 un',
                source: 'manual' as const,
                checked: Boolean(m.checked),
              }));
            } catch {}
          }

          const migrated: AppStoredState = {
            version: 1,
            ingredients: '',
            currentSearchQuery: '',
            recipes: migratedRecipes,
            hasGenerated: migratedRecipes.length > 0,
            favorites,
            mealPlan: migratedMealPlan,
            manualShoppingItems: manualItems,
            checkedShoppingKeys: [],
            clearedShoppingKeys: [],
            updatedAt: Date.now(),
          };

          this.saveAll(migrated, userId);
          return migrated;
        }
      }
    } catch (e) {
      console.error('Error loading state from localStorage:', e);
    }

    return null;
  }

  /**
   * Asynchronous load from Supabase if a user session exists
   */
  async loadFromSupabase(userId?: string | null): Promise<AppStoredState | null> {
    if (!isSupabaseConfigured || !supabase) return null;

    try {
      const targetUserId = userId || (await getCurrentUserId());
      if (!targetUserId) return null;

      const [ingredients, recipes, favorites, mealPlan, shoppingItems] = await Promise.all([
        supabaseStorage.loadIngredients(targetUserId).catch(() => null),
        supabaseStorage.loadRecipes(targetUserId).catch(() => null),
        supabaseStorage.loadFavorites(targetUserId).catch(() => null),
        supabaseStorage.loadMealPlan(targetUserId).catch(() => null),
        supabaseStorage.loadShoppingItems(targetUserId).catch(() => null),
      ]);

      // Preserve active generation IDs from local storage
      const currentLocal = this.load(targetUserId);
      const activeIds = currentLocal?.activeGenerationRecipeIds || [];

      const state: AppStoredState = {
        version: 1,
        ingredients: ingredients || '',
        currentSearchQuery: ingredients || '',
        recipes: recipes || [],
        activeGenerationRecipeIds: activeIds,
        hasGenerated: activeIds.length > 0,
        favorites: favorites || [],
        mealPlan: mealPlan || { ...emptyMealPlanIdState },
        manualShoppingItems: shoppingItems || [],
        checkedShoppingKeys: (shoppingItems || []).filter((i) => i.checked).map((i) => i.id),
        clearedShoppingKeys: [],
        updatedAt: Date.now(),
      };

      // Update user-isolated local storage cache to keep synchronized
      this.saveAll(state, targetUserId);
      return state;
    } catch (err) {
      console.warn('Could not load from Supabase, maintaining local storage:', err);
      return null;
    }
  }

  saveAll(state: AppStoredState, userId?: string | null): void {
    try {
      const key = this.getStorageKey(userId);
      this.inMemoryCache.set(key, state);
      localStorage.setItem(key, JSON.stringify(state));
    } catch (e) {
      console.error('Error saving state to localStorage:', e);
    }
  }

  private updatePartial(
    updater: (current: AppStoredState) => AppStoredState,
    userId?: string | null
  ): AppStoredState {
    const current = this.load(userId) || {
      version: 1,
      ingredients: '',
      currentSearchQuery: '',
      recipes: [],
      hasGenerated: false,
      favorites: [],
      mealPlan: { ...emptyMealPlanIdState },
      manualShoppingItems: [],
      checkedShoppingKeys: [],
      clearedShoppingKeys: [],
      updatedAt: Date.now(),
    };

    const updated = updater(current);
    updated.updatedAt = Date.now();
    this.saveAll(updated, userId);
    return updated;
  }

  /**
   * Save user ingredients to local cache / localStorage only.
   * Remote Supabase synchronization is handled exclusively by ChefContext.
   */
  saveIngredients(ingredients: string, currentQuery?: string, userId?: string | null): void {
    this.updatePartial((curr) => ({
      ...curr,
      ingredients,
      currentSearchQuery: currentQuery !== undefined ? currentQuery : curr.currentSearchQuery,
    }), userId);
  }

  /**
   * Save recipes generated by Gemini with validation
   */
  saveRecipes(recipes: Recipe[], hasGenerated?: boolean, userId?: string | null): void {
    const validRecipes = recipes.filter(
      (r) => r && r.id && (r.name || r.title) && r.category
    );

    this.updatePartial((curr) => ({
      ...curr,
      recipes: validRecipes,
      hasGenerated: hasGenerated !== undefined ? hasGenerated : validRecipes.length > 0,
    }), userId);

    // Asynchronously sync to Supabase if user is authenticated
    (async () => {
      const uid = userId || (await getCurrentUserId());
      if (uid && validRecipes.length > 0) {
        supabaseStorage.saveRecipes(uid, validRecipes).catch((err) => {
          console.warn('Supabase saveRecipes error:', err);
          this.notifySyncError();
        });
      }
    })();
  }

  /**
   * Save the active generation recipe IDs (strictly the 16 recipes of the current query)
   */
  saveActiveGenerationIds(recipeIds: string[], userId?: string | null): void {
    this.updatePartial((curr) => ({
      ...curr,
      activeGenerationRecipeIds: recipeIds,
      hasGenerated: recipeIds.length > 0,
    }), userId);
  }

  /**
   * Save user's favorited recipe IDs
   */
  saveFavorites(favorites: string[], userId?: string | null): void {
    const uniqueFavs = Array.from(new Set(favorites));
    this.updatePartial((curr) => ({
      ...curr,
      favorites: uniqueFavs,
    }), userId);

    // Asynchronously sync to Supabase if user is authenticated
    (async () => {
      const uid = userId || (await getCurrentUserId());
      if (uid) {
        try {
          const currentRemote = await supabaseStorage.loadFavorites(uid);
          const currentSet = new Set(currentRemote || []);
          const targetSet = new Set(uniqueFavs);

          // Add new favorites
          for (const favId of targetSet) {
            if (!currentSet.has(favId)) {
              await supabaseStorage.addFavorite(uid, favId);
            }
          }

          // Remove deleted favorites
          for (const favId of currentSet) {
            if (!targetSet.has(favId)) {
              await supabaseStorage.removeFavorite(uid, favId);
            }
          }
        } catch (err) {
          console.warn('Supabase favorites sync error:', err);
          this.notifySyncError();
        }
      }
    })();
  }

  /**
   * Save user's weekly meal plan
   */
  saveMealPlan(mealPlan: MealPlanIdState, userId?: string | null): void {
    this.updatePartial((curr) => ({
      ...curr,
      mealPlan,
    }), userId);

    // Asynchronously sync to Supabase if user is authenticated
    (async () => {
      const uid = userId || (await getCurrentUserId());
      if (uid) {
        supabaseStorage.saveMealPlan(uid, mealPlan).catch((err) => {
          console.warn('Supabase saveMealPlan error:', err);
          this.notifySyncError();
        });
      }
    })();
  }

  /**
   * Save shopping list items
   */
  saveShopping(
    manualItems: ShoppingItemState[],
    checkedKeys: string[],
    clearedKeys: string[],
    userId?: string | null
  ): void {
    this.updatePartial((curr) => ({
      ...curr,
      manualShoppingItems: manualItems,
      checkedShoppingKeys: Array.from(new Set(checkedKeys)),
      clearedShoppingKeys: Array.from(new Set(clearedKeys)),
    }), userId);

    // Asynchronously sync to Supabase if user is authenticated
    (async () => {
      const uid = userId || (await getCurrentUserId());
      if (uid) {
        supabaseStorage.saveShoppingItems(uid, manualItems).catch((err) => {
          console.warn('Supabase saveShoppingItems error:', err);
          this.notifySyncError();
        });
      }
    })();
  }

  /**
   * Section 10 & 11: Idempotent Migration of localStorage data to Supabase
   * Runs only when an authentic user is signed in (never with dummy/fake users)
   * Avoids duplicates by verifying existing remote records before inserting.
   */
  async migrateLocalToSupabase(userId: string): Promise<boolean> {
    if (!userId || !supabase || !isSupabaseConfigured) {
      return false;
    }

    // Load unauthenticated local data
    const localData = this.load(null);
    if (!localData) return true;

    try {
      // 1. Migrate ingredients if remote is empty
      const remoteIngredients = await supabaseStorage.loadIngredients(userId).catch(() => null);
      if (!remoteIngredients && localData.ingredients) {
        await supabaseStorage.saveIngredients(userId, localData.ingredients);
      }

      // 2. Migrate recipes without duplicating existing IDs
      if (localData.recipes && localData.recipes.length > 0) {
        const remoteRecipes = (await supabaseStorage.loadRecipes(userId).catch(() => null)) || [];
        const existingRecipeIds = new Set(remoteRecipes.map((r) => r.id));
        const newRecipesToInsert = localData.recipes.filter((r) => !existingRecipeIds.has(r.id));

        if (newRecipesToInsert.length > 0) {
          await supabaseStorage.saveRecipes(userId, newRecipesToInsert);
        }
      }

      // 3. Migrate favorites without duplicating
      if (localData.favorites && localData.favorites.length > 0) {
        const remoteFavs = (await supabaseStorage.loadFavorites(userId).catch(() => null)) || [];
        const existingFavSet = new Set(remoteFavs);

        for (const favId of localData.favorites) {
          if (!existingFavSet.has(favId)) {
            await supabaseStorage.addFavorite(userId, favId);
          }
        }
      }

      // 4. Migrate meal plan without overriding existing planned days
      if (localData.mealPlan) {
        const remotePlan = (await supabaseStorage.loadMealPlan(userId).catch(() => null)) || {
          ...emptyMealPlanIdState,
        };
        const mergedPlan: MealPlanIdState = { ...remotePlan };

        const days: DayOfWeek[] = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
        let hasNewPlanItems = false;

        days.forEach((day) => {
          if (!mergedPlan[day] && localData.mealPlan[day]) {
            mergedPlan[day] = localData.mealPlan[day];
            hasNewPlanItems = true;
          }
        });

        if (hasNewPlanItems) {
          await supabaseStorage.saveMealPlan(userId, mergedPlan);
        }
      }

      // 5. Migrate manual shopping items without duplicating
      if (localData.manualShoppingItems && localData.manualShoppingItems.length > 0) {
        const remoteShopping = (await supabaseStorage.loadShoppingItems(userId).catch(() => null)) || [];
        const existingItemNames = new Set(remoteShopping.map((i) => i.name.toLowerCase().trim()));

        const itemsToAdd = localData.manualShoppingItems.filter(
          (i) => !existingItemNames.has(i.name.toLowerCase().trim())
        );

        if (itemsToAdd.length > 0) {
          const combined = [...remoteShopping, ...itemsToAdd];
          await supabaseStorage.saveShoppingItems(userId, combined);
        }
      }

      console.info('LocalStorage successfully migrated to Supabase for user:', userId);
      return true;
    } catch (err) {
      console.error('Error during localStorage -> Supabase migration:', err);
      this.notifySyncError();
      return false;
    }
  }

  /**
   * Reset in-memory cache to ensure user separation on logout
   */
  clearMemoryCache(): void {
    this.inMemoryCache.clear();
  }

  /**
   * Reset all data locally and in memory
   */
  clearAll(userId?: string | null): void {
    try {
      const key = this.getStorageKey(userId);
      this.inMemoryCache.delete(key);
      localStorage.removeItem(key);
      localStorage.removeItem(STORAGE_KEY_BASE);
      localStorage.removeItem(LEGACY_KEYS.weeklyPlan);
      localStorage.removeItem(LEGACY_KEYS.favorites);
      localStorage.removeItem(LEGACY_KEYS.manualShopping);
      localStorage.removeItem(LEGACY_KEYS.checkedShopping);
      localStorage.removeItem(LEGACY_KEYS.clearedShopping);
    } catch (e) {
      console.error('Error clearing localStorage:', e);
    }
  }
}

// Singleton storage export
export const appStorage = new StorageManager();
