import { supabase } from '../lib/supabase';
import { Recipe, DayOfWeek } from '../types';
import { MealPlanIdState, ShoppingItemState, emptyMealPlanIdState } from './storage';

export interface DbIngredient {
  id: string;
  user_id: string;
  name: string;
  quantity: string | null;
  created_at: string;
  updated_at: string;
}

// User-isolated queue and version tracking for ingredients persistence to prevent concurrency race conditions
const ingredientsSaveQueueByUser = new Map<string, Promise<void>>();
const ingredientsLatestVersionByUser = new Map<string, number>();

/**
 * Supabase Storage Service
 * Handles direct database operations with strict Row Level Security (RLS) enforcement.
 */
export const supabaseStorage = {
  // ============================================================================
  // 1. INGREDIENTES (public.ingredients)
  // ============================================================================

  /**
   * Load user's saved ingredients from Supabase
   */
  async loadIngredients(userId: string): Promise<string | null> {
    if (!supabase || !userId) return null;
    const { data, error } = await supabase
      .from('ingredients')
      .select('id, name, quantity')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) {
      console.warn('Supabase loadIngredients error:', error.message);
      throw error;
    }

    if (!data || data.length === 0) return null;
    return data.map((i) => (i.quantity ? `${i.name} (${i.quantity})` : i.name)).join(', ');
  },

  /**
   * Load raw ingredient records from Supabase
   */
  async loadIngredientsList(userId: string): Promise<DbIngredient[]> {
    if (!supabase || !userId) return [];
    const { data, error } = await supabase
      .from('ingredients')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) {
      console.warn('Supabase loadIngredientsList error:', error.message);
      return [];
    }

    return (data as DbIngredient[]) || [];
  },

  /**
   * Add a single ingredient to public.ingredients
   */
  async addIngredient(
    userId: string,
    name: string,
    quantity: string | null = null
  ): Promise<DbIngredient | null> {
    if (!supabase || !userId || !name.trim()) return null;

    const { data, error } = await supabase
      .from('ingredients')
      .insert({
        user_id: userId,
        name: name.trim(),
        quantity: quantity?.trim() || null,
      })
      .select()
      .single();

    if (error) {
      console.warn('Supabase addIngredient error:', error.message);
      throw error;
    }

    return data as DbIngredient;
  },

  /**
   * Update an existing ingredient in public.ingredients
   */
  async updateIngredient(
    userId: string,
    id: string,
    name: string,
    quantity: string | null = null
  ): Promise<void> {
    if (!supabase || !userId || !id) return;

    const { error } = await supabase
      .from('ingredients')
      .update({
        name: name.trim(),
        quantity: quantity?.trim() || null,
      })
      .eq('user_id', userId)
      .eq('id', id);

    if (error) {
      console.warn('Supabase updateIngredient error:', error.message);
      throw error;
    }
  },

  /**
   * Delete an ingredient from public.ingredients
   */
  async deleteIngredient(userId: string, id: string): Promise<void> {
    if (!supabase || !userId || !id) return;

    const { error } = await supabase
      .from('ingredients')
      .delete()
      .eq('user_id', userId)
      .eq('id', id);

    if (error) {
      console.warn('Supabase deleteIngredient error:', error.message);
      throw error;
    }
  },

  /**
   * Synchronize all ingredients for user from comma/newline-separated text.
   * Serialized and versioned to prevent concurrent race conditions.
   */
  async saveIngredients(userId: string, ingredientsText: string): Promise<void> {
    if (!supabase || !userId) return;

    // Track operation version to discard obsolete out-of-order writes
    const nextVersion = (ingredientsLatestVersionByUser.get(userId) || 0) + 1;
    ingredientsLatestVersionByUser.set(userId, nextVersion);

    const previousPromise = ingredientsSaveQueueByUser.get(userId) || Promise.resolve();

    const currentPromise = (async () => {
      // Wait for any previous in-flight operation for this user to finish
      await previousPromise.catch(() => {});

      // If a newer save was queued while waiting, skip this obsolete one
      if (ingredientsLatestVersionByUser.get(userId) !== nextVersion) {
        return;
      }

      const items = ingredientsText
        .split(/[,;\n]+/)
        .map((s) => s.trim())
        .filter(Boolean);

      // If input is empty, delete all user ingredients and return
      if (items.length === 0) {
        const { error: delError } = await supabase
          .from('ingredients')
          .delete()
          .eq('user_id', userId);

        if (delError) {
          console.error('Supabase delete ingredients error:', delError);
          throw delError;
        }
        return;
      }

      // Delete previous ingredients for this user
      const { error: delError } = await supabase
        .from('ingredients')
        .delete()
        .eq('user_id', userId);

      if (delError) {
        console.error('Supabase delete ingredients error:', delError);
        throw delError;
      }

      // Re-verify that this operation is still the latest before inserting
      if (ingredientsLatestVersionByUser.get(userId) !== nextVersion) {
        return;
      }

      const rows = items.map((raw) => {
        const match = raw.match(/^(.*?)\s*\((.*?)\)$/);
        if (match) {
          return {
            user_id: userId,
            name: match[1].trim(),
            quantity: match[2].trim(),
          };
        }
        return {
          user_id: userId,
          name: raw,
          quantity: null,
        };
      });

      const { error: insError } = await supabase.from('ingredients').insert(rows);
      if (insError) {
        console.error('Supabase insert ingredients error:', insError);
        throw insError;
      }
    })();

    ingredientsSaveQueueByUser.set(userId, currentPromise);
    return currentPromise;
  },

  // ============================================================================
  // 2. RECEITAS GERADAS (public.recipes)
  // ============================================================================

  /**
   * Load recipes generated by the user from public.recipes
   * Fetches up to 100 recipes so that favorites and planned meals from earlier generations are always resolved.
   */
  async loadRecipes(userId: string): Promise<Recipe[] | null> {
    if (!supabase || !userId) return null;
    const { data, error } = await supabase
      .from('recipes')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(100);

    if (error) {
      console.warn('Supabase loadRecipes error:', error.message);
      throw error;
    }

    if (!data || data.length === 0) return null;

    return data.map((r: any) => ({
      id: r.id,
      name: r.name,
      title: r.name,
      category: r.category,
      categoryName:
        r.category === 'pratica'
          ? 'Práticas'
          : r.category === 'facil'
          ? 'Fáceis'
          : r.category === 'diferentona'
          ? 'Diferentonas'
          : 'Elaboradas',
      categoryEmoji:
        r.category === 'pratica'
          ? '⚡'
          : r.category === 'facil'
          ? '😊'
          : r.category === 'diferentona'
          ? '🤪'
          : '👨‍🍳',
      categoryTagline: r.description || '',
      description: r.description || '',
      difficulty: r.difficulty || 'Fácil',
      difficultyRaw: (r.difficulty?.toLowerCase() as any) || 'facil',
      preparation_time_minutes: r.preparation_time_minutes || 20,
      timeMinutes: r.preparation_time_minutes || 20,
      servings: r.servings || 2,
      available_ingredients: r.available_ingredients || [],
      additional_ingredients: r.additional_ingredients || [],
      basic_pantry_ingredients: r.basic_pantry_ingredients || [],
      steps: r.steps || [],
      instructions: r.steps || [],
      ownedIngredients: (r.available_ingredients || []).map((i: any) =>
        i.quantity ? `${i.name} (${i.quantity})` : i.name
      ),
      extraIngredients: (r.additional_ingredients || []).map((i: any) =>
        i.quantity ? `${i.name} (${i.quantity})` : i.name
      ),
      pantryIngredients: (r.basic_pantry_ingredients || []).map((i: any) =>
        i.quantity ? `${i.name} (${i.quantity})` : i.name
      ),
    }));
  },

  /**
   * Save valid recipes to public.recipes
   */
  async saveRecipes(userId: string, recipes: Recipe[]): Promise<void> {
    if (!supabase || !userId || recipes.length === 0) return;

    const rows = recipes.map((r) => ({
      id: r.id,
      user_id: userId,
      category: r.category,
      name: r.name || r.title,
      description: r.description,
      difficulty: r.difficulty,
      preparation_time_minutes: r.preparation_time_minutes || r.timeMinutes,
      servings: r.servings || 2,
      available_ingredients: r.available_ingredients || [],
      additional_ingredients: r.additional_ingredients || [],
      basic_pantry_ingredients: r.basic_pantry_ingredients || [],
      steps: r.steps || r.instructions || [],
    }));

    const { error } = await supabase
      .from('recipes')
      .upsert(rows, { onConflict: 'id' });

    if (error) {
      console.warn('Supabase saveRecipes error:', error.message);
      throw error;
    }
  },

  // ============================================================================
  // 3. FAVORITOS (public.favorites)
  // ============================================================================

  /**
   * Load favorite recipe IDs for the authenticated user from public.favorites
   */
  async loadFavorites(userId: string): Promise<string[] | null> {
    if (!supabase || !userId) return null;
    const { data, error } = await supabase
      .from('favorites')
      .select('recipe_id')
      .eq('user_id', userId);

    if (error) {
      console.warn('Supabase loadFavorites error:', error.message);
      throw error;
    }

    if (!data) return [];
    return data.map((f) => f.recipe_id);
  },

  /**
   * Add a recipe to favorites in public.favorites
   */
  async addFavorite(userId: string, recipeId: string): Promise<void> {
    if (!supabase || !userId || !recipeId) return;
    const { error } = await supabase
      .from('favorites')
      .upsert(
        { user_id: userId, recipe_id: recipeId },
        { onConflict: 'user_id,recipe_id' }
      );

    if (error) {
      console.warn('Supabase addFavorite error:', error.message);
      throw error;
    }
  },

  /**
   * Remove a recipe from favorites in public.favorites
   */
  async removeFavorite(userId: string, recipeId: string): Promise<void> {
    if (!supabase || !userId || !recipeId) return;
    const { error } = await supabase
      .from('favorites')
      .delete()
      .eq('user_id', userId)
      .eq('recipe_id', recipeId);

    if (error) {
      console.warn('Supabase removeFavorite error:', error.message);
      throw error;
    }
  },

  // ============================================================================
  // 4. CARDÁPIO SEMANAL (public.meal_plan)
  // ============================================================================

  /**
   * Load meal plan mapping (day_of_week -> recipe_id) from public.meal_plan
   */
  async loadMealPlan(userId: string): Promise<MealPlanIdState | null> {
    if (!supabase || !userId) return null;
    const { data, error } = await supabase
      .from('meal_plan')
      .select('day_of_week, recipe_id')
      .eq('user_id', userId);

    if (error) {
      console.warn('Supabase loadMealPlan error:', error.message);
      throw error;
    }

    const plan: MealPlanIdState = { ...emptyMealPlanIdState };
    if (!data) return plan;

    data.forEach((row) => {
      const day = row.day_of_week as DayOfWeek;
      if (day in plan) {
        plan[day] = row.recipe_id;
      }
    });

    return plan;
  },

  /**
   * Save entire meal plan with atomic upserts and deletes for vacant days
   */
  async saveMealPlan(userId: string, mealPlan: MealPlanIdState): Promise<void> {
    if (!supabase || !userId) return;

    const days: DayOfWeek[] = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];
    const daysToDelete: string[] = [];
    const rowsToUpsert: { user_id: string; day_of_week: string; recipe_id: string }[] = [];

    days.forEach((day) => {
      const recId = mealPlan[day];
      if (recId) {
        rowsToUpsert.push({
          user_id: userId,
          day_of_week: day,
          recipe_id: recId,
        });
      } else {
        daysToDelete.push(day);
      }
    });

    // Delete vacant days
    if (daysToDelete.length > 0) {
      const { error: delError } = await supabase
        .from('meal_plan')
        .delete()
        .eq('user_id', userId)
        .in('day_of_week', daysToDelete);

      if (delError) {
        console.warn('Supabase delete vacant meal plan days error:', delError.message);
      }
    }

    // Upsert planned days
    if (rowsToUpsert.length > 0) {
      const { error: upsertError } = await supabase
        .from('meal_plan')
        .upsert(rowsToUpsert, { onConflict: 'user_id,day_of_week' });

      if (upsertError) {
        console.warn('Supabase upsert meal_plan error:', upsertError.message);
        throw upsertError;
      }
    }
  },

  /**
   * Update or remove a single day in public.meal_plan
   */
  async updateMealPlanDay(
    userId: string,
    day: DayOfWeek,
    recipeId: string | null
  ): Promise<void> {
    if (!supabase || !userId) return;

    if (!recipeId) {
      const { error } = await supabase
        .from('meal_plan')
        .delete()
        .eq('user_id', userId)
        .eq('day_of_week', day);

      if (error) {
        console.warn('Supabase delete meal_plan day error:', error.message);
        throw error;
      }
      return;
    }

    const { error } = await supabase
      .from('meal_plan')
      .upsert(
        { user_id: userId, day_of_week: day, recipe_id: recipeId },
        { onConflict: 'user_id,day_of_week' }
      );

    if (error) {
      console.warn('Supabase upsert meal_plan day error:', error.message);
      throw error;
    }
  },

  /**
   * Clear all meal plan days for user
   */
  async clearMealPlan(userId: string): Promise<void> {
    if (!supabase || !userId) return;
    const { error } = await supabase
      .from('meal_plan')
      .delete()
      .eq('user_id', userId);

    if (error) {
      console.warn('Supabase clearMealPlan error:', error.message);
      throw error;
    }
  },

  // ============================================================================
  // 5. LISTA DE COMPRAS (public.shopping_items)
  // ============================================================================

  /**
   * Load shopping items from Supabase
   */
  async loadShoppingItems(userId: string): Promise<ShoppingItemState[] | null> {
    if (!supabase || !userId) return null;
    const { data, error } = await supabase
      .from('shopping_items')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('Supabase loadShoppingItems error:', error.message);
      throw error;
    }

    if (!data) return [];
    return data.map((item) => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity || '1 un',
      amount: item.quantity || '1 un',
      source: item.source as 'recipe' | 'manual',
      checked: Boolean(item.checked),
    }));
  },

  /**
   * Save shopping items to Supabase
   */
  async saveShoppingItems(
    userId: string,
    items: ShoppingItemState[]
  ): Promise<void> {
    if (!supabase || !userId) return;

    // Delete existing shopping items for user
    const { error: delError } = await supabase
      .from('shopping_items')
      .delete()
      .eq('user_id', userId);

    if (delError) {
      console.warn('Supabase delete shopping_items error:', delError.message);
      throw delError;
    }

    if (items.length === 0) return;

    const rows = items.map((item) => ({
      id: item.id,
      user_id: userId,
      name: item.name,
      quantity: item.quantity || item.amount || '1 un',
      source: item.source || 'manual',
      checked: Boolean(item.checked),
    }));

    const { error: insError } = await supabase
      .from('shopping_items')
      .insert(rows);

    if (insError) {
      console.warn('Supabase insert shopping_items error:', insError.message);
      throw insError;
    }
  },

  /**
   * Toggle checked state of a shopping item
   */
  async toggleShoppingItemChecked(
    userId: string,
    itemId: string,
    checked: boolean
  ): Promise<void> {
    if (!supabase || !userId) return;
    const { error } = await supabase
      .from('shopping_items')
      .update({ checked })
      .eq('user_id', userId)
      .eq('id', itemId);

    if (error) {
      console.warn('Supabase toggleShoppingItemChecked error:', error.message);
      throw error;
    }
  },
};
