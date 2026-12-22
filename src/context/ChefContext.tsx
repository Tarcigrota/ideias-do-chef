import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  useEffect,
  useRef,
  ReactNode,
} from 'react';
import {
  Recipe,
  DayOfWeek,
  ActiveTab,
  ShoppingItem,
  GeminiRecipeRaw,
} from '../types';
import { DAYS_OF_WEEK } from '../data/mockRecipes';
import { formatGeminiRecipe } from '../utils/recipeUtils';
import {
  appStorage,
  emptyMealPlanIdState,
  MealPlanIdState,
  ShoppingItemState,
} from '../services/storage';
import { supabaseStorage } from '../services/supabaseStorage';
import { isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface ToastMessage {
  id: number;
  message: string;
  type?: 'success' | 'info' | 'error';
}

export interface ChefContextType {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  ingredientsInput: string;
  setIngredientsInput: (val: string) => void;
  recipes: Recipe[];
  generatedRecipes: Recipe[];
  hasGenerated: boolean;
  startNewSearch: () => void;
  isGenerating: boolean;
  generationError: string | null;
  activeRecipe: Recipe | null;
  openRecipe: (recipe: Recipe) => void;
  closeRecipe: () => void;
  favoriteIds: Set<string>;
  toggleFavorite: (recipeId: string, recipeObj?: Recipe) => void;
  isFavorite: (recipeId: string) => boolean;
  getFavoriteRecipes: () => Recipe[];
  recipeRepository: Map<string, Recipe>;
  selectedForPlanIds: Set<string>;
  toggleSelectForPlan: (recipeId: string) => void;
  selectAllFavoritesForPlan: () => void;
  clearSelectionForPlan: () => void;
  applyFavoritesToMealPlan: () => void;
  mealPlan: MealPlanIdState;
  mealPlanIds: MealPlanIdState;
  weeklyPlan: Record<DayOfWeek, Recipe[]>;
  assignRecipeToDay: (day: DayOfWeek, recipe: Recipe) => void;
  addToMealPlan: (recipe: Recipe) => boolean;
  autoAddRecipeToPlan: (recipe: Recipe) => boolean;
  isRecipeInPlan: (recipeId: string) => boolean;
  clearMealPlan: () => void;
  removeRecipeFromDay: (day: DayOfWeek, recipeId: string) => void;
  moveRecipeBetweenDays: (sourceDay: DayOfWeek, targetDay: DayOfWeek, recipeId: string) => void;
  organizeMealPlan: () => void;
  generateNewSuggestion: () => void;
  saveMealPlan: () => void;
  shoppingOwned: ShoppingItem[];
  shoppingToBuy: ShoppingItem[];
  toggleShoppingItem: (id: string, isOwned: boolean) => void;
  addShoppingItem: (name: string, amount: string, isOwned: boolean) => void;
  deleteShoppingItem: (id: string, isOwned: boolean) => void;
  manualShoppingItems: ShoppingItemState[];
  addManualShoppingItem: (name: string, amount: string) => void;
  removeManualShoppingItem: (id: string) => void;
  checkedShoppingKeys: Set<string>;
  toggleShoppingCheck: (key: string) => void;
  clearedShoppingKeys: Set<string>;
  clearPurchasedShoppingItems: () => void;
  resetAllData: () => void;
  toast: ToastMessage | null;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  handleGenerateIdeas: (customInput?: string) => Promise<void>;
  currentSearchQuery: string;
  retryGeneration: () => void;
  isSupabaseConfigured: boolean;
}

const ChefContext = createContext<ChefContextType | undefined>(undefined);

// Algorithm to organize meal plan recipes maximizing variety across the week
function findBestVarietyOrder(recipes: Recipe[]): Recipe[] {
  if (recipes.length <= 1) return recipes;

  // Generate permutations for N <= 7
  const getPermutations = (arr: Recipe[]): Recipe[][] => {
    if (arr.length <= 1) return [arr];
    const result: Recipe[][] = [];
    for (let i = 0; i < arr.length; i++) {
      const current = arr[i];
      const remaining = arr.slice(0, i).concat(arr.slice(i + 1));
      const subPerms = getPermutations(remaining);
      for (const sub of subPerms) {
        result.push([current, ...sub]);
      }
    }
    return result;
  };

  const perms = getPermutations(recipes);

  const getPrimaryTheme = (r: Recipe): string => {
    const text = `${r.title} ${r.categoryName || ''} ${(r.available_ingredients || []).map((i) => i.name).join(' ')}`.toLowerCase();
    if (text.includes('frango') || text.includes('ave')) return 'frango';
    if (text.includes('carne') || text.includes('bife') || text.includes('moída') || text.includes('costela')) return 'carne';
    if (text.includes('peixe') || text.includes('salmão') || text.includes('atum') || text.includes('camarão')) return 'frutos_do_mar';
    if (text.includes('massa') || text.includes('macarrão') || text.includes('espaguete') || text.includes('lasanha')) return 'massa';
    if (text.includes('arroz') || text.includes('risoto')) return 'arroz';
    if (text.includes('ovo') || text.includes('omelete')) return 'ovo';
    if (text.includes('legume') || text.includes('salada') || text.includes('vegetal')) return 'vegetariano';
    return r.category || 'geral';
  };

  const scorePermutation = (p: Recipe[]): number => {
    let score = 100;
    for (let i = 0; i < p.length - 1; i++) {
      const cur = p[i];
      const next = p[i + 1];

      // Penalty for consecutive identical category
      if (cur.category === next.category) {
        score -= 50;
      } else {
        score += 25; // Bonus for category alternation
      }

      // Strict penalty for consecutive 'elaborada' recipes
      if (cur.category === 'elaborada' && next.category === 'elaborada') {
        score -= 80;
      }

      // Bonus for alternating quick (pratica/facil) and elaborate/diferentona
      const curIsQuick = cur.category === 'pratica' || cur.category === 'facil';
      const nextIsQuick = next.category === 'pratica' || next.category === 'facil';
      if (curIsQuick !== nextIsQuick) {
        score += 20;
      }

      // Penalty for consecutive shared protein/theme
      const themeCur = getPrimaryTheme(cur);
      const themeNext = getPrimaryTheme(next);
      if (themeCur !== 'geral' && themeCur === themeNext) {
        score -= 45;
      }

      // Prep time variation
      const curTime = cur.preparation_time_minutes || cur.timeMinutes || 30;
      const nextTime = next.preparation_time_minutes || next.timeMinutes || 30;
      if (Math.abs(curTime - nextTime) >= 15) {
        score += 15;
      }
    }

    return score + Math.random() * 4;
  };

  let best = perms[0];
  let bestScore = -Infinity;

  for (const perm of perms) {
    const s = scorePermutation(perm);
    if (s > bestScore) {
      bestScore = s;
      best = perm;
    }
  }

  return best;
}

export const ChefProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id || null;

  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [ingredientsInput, setIngredientsInputState] = useState<string>('');
  const [currentSearchQuery, setCurrentSearchQuery] = useState<string>('');

  // AI Generation States
  const [generatedRecipes, setGeneratedRecipes] = useState<Recipe[]>([]);
  const [hasGenerated, setHasGenerated] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Recipe cache (Map<recipeId, Recipe>) to dereference normalized states
  const [recipeRepository, setRecipeRepository] = useState<Map<string, Recipe>>(new Map());

  const [activeRecipe, setActiveRecipe] = useState<Recipe | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [selectedForPlanIds, setSelectedForPlanIds] = useState<Set<string>>(new Set());
  const [mealPlanIds, setMealPlanIds] = useState<MealPlanIdState>({ ...emptyMealPlanIdState });

  // Shopping Manual items & checked tracking
  const [manualShoppingItems, setManualShoppingItems] = useState<ShoppingItemState[]>([]);
  const [checkedShoppingKeys, setCheckedShoppingKeys] = useState<Set<string>>(new Set());
  const [clearedShoppingKeys, setClearedShoppingKeys] = useState<Set<string>>(new Set());

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const newToast = { id: Date.now(), message, type };
    setToast(newToast);
    setTimeout(() => {
      setToast((curr) => (curr?.id === newToast.id ? null : curr));
    }, 3800);
  };

  // Section 15: Subscribe to sync errors for user-friendly notifications
  useEffect(() => {
    const unsubscribe = appStorage.onSyncError((msg) => {
      showToast(msg, 'info');
    });
    return unsubscribe;
  }, []);

  // Section 8, 9, 24, 25: Load user data upon authentication, or clear upon logout
  useEffect(() => {
    if (!userId) {
      // Clear memory cache so next user never sees prior user's data
      appStorage.clearMemoryCache();
      setIngredientsInputState('');
      setCurrentSearchQuery('');
      setGeneratedRecipes([]);
      setHasGenerated(false);
      setActiveTab('home');
      setFavoriteIds(new Set());
      setMealPlanIds({ ...emptyMealPlanIdState });
      setManualShoppingItems([]);
      setCheckedShoppingKeys(new Set());
      setClearedShoppingKeys(new Set());
      setRecipeRepository(new Map());
      return;
    }

    // 1. Instant local load for this user
    const local = appStorage.load(userId);
    if (local) {
      if (local.recipes && local.recipes.length > 0) {
        setRecipeRepository((prev) => {
          const next = new Map(prev);
          local.recipes.forEach((r) => next.set(r.id, r));
          return next;
        });
      }

      // Ao entrar novamente: generatedRecipes e ingredientsInput sempre iniciam zerados na HomeScreen
      setIngredientsInputState('');
      setCurrentSearchQuery('');
      setGeneratedRecipes([]);
      setHasGenerated(false);
      setActiveTab('home');

      if (local.favorites) setFavoriteIds(new Set(local.favorites));
      if (local.mealPlan) setMealPlanIds(local.mealPlan);
      if (local.manualShoppingItems) setManualShoppingItems(local.manualShoppingItems);
      if (local.checkedShoppingKeys) setCheckedShoppingKeys(new Set(local.checkedShoppingKeys));
    }

    // 2. Fetch real data from Supabase for this authenticated user
    appStorage.loadFromSupabase(userId).then((remote) => {
      if (!remote) return;
      if (remote.recipes && remote.recipes.length > 0) {
        // ALWAYS populate the full historical catalog in recipeRepository
        setRecipeRepository((prev) => {
          const next = new Map(prev);
          remote.recipes.forEach((r) => next.set(r.id, r));
          return next;
        });
      }
      if (remote.favorites) {
        setFavoriteIds(new Set(remote.favorites));
      }
      if (remote.mealPlan) {
        setMealPlanIds(remote.mealPlan);
      }
      if (remote.manualShoppingItems) {
        setManualShoppingItems(remote.manualShoppingItems);
      }
      if (remote.checkedShoppingKeys) {
        setCheckedShoppingKeys(new Set(remote.checkedShoppingKeys));
      }
    });
  }, [userId]);

  // Ref to debounce remote ingredients saving to Supabase and prevent race conditions
  const ingredientsSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Wrapper for ingredientsInput that saves to storage and real Supabase with userId
  const setIngredientsInput = (val: string) => {
    // 1. Immediately update React state
    setIngredientsInputState(val);

    // 2. Immediately update local storage/cache (purely local, no remote call)
    appStorage.saveIngredients(val, val, userId);

    if (userId) {
      // 3. Cancel any pending timer
      if (ingredientsSaveTimeoutRef.current) {
        clearTimeout(ingredientsSaveTimeoutRef.current);
        ingredientsSaveTimeoutRef.current = null;
      }

      // If user cleared all ingredients, execute immediate removal
      if (!val.trim()) {
        supabaseStorage.saveIngredients(userId, '').catch((err) => {
          console.error('Supabase clear ingredients error:', err);
        });
        return;
      }

      // 4. Debounce: exactly 600ms before sending single remote call to Supabase
      ingredientsSaveTimeoutRef.current = setTimeout(() => {
        supabaseStorage.saveIngredients(userId, val).catch((err) => {
          console.error('Supabase saveIngredients error:', err);
        });
      }, 600);
    }
  };

  // Derived weeklyPlan that dereferences recipe IDs from recipeRepository
  const weeklyPlan: Record<DayOfWeek, Recipe[]> = useMemo(() => {
    const result: Record<DayOfWeek, Recipe[]> = {
      segunda: [],
      terca: [],
      quarta: [],
      quinta: [],
      sexta: [],
      sabado: [],
      domingo: [],
    };

    const days: DayOfWeek[] = [
      'segunda',
      'terca',
      'quarta',
      'quinta',
      'sexta',
      'sabado',
      'domingo',
    ];

    days.forEach((day) => {
      const id = mealPlanIds[day];
      if (id) {
        const recipe = recipeRepository.get(id);
        if (recipe) {
          result[day] = [recipe];
        }
      }
    });

    return result;
  }, [mealPlanIds, recipeRepository]);

  const openRecipe = (recipe: Recipe) => {
    setActiveRecipe(recipe);
  };

  const closeRecipe = () => {
    setActiveRecipe(null);
  };

  // Favorites management with direct Supabase sync
  const toggleFavorite = (recipeId: string, recipeObj?: Recipe) => {
    if (recipeObj) {
      setRecipeRepository((prev) => {
        if (prev.has(recipeId)) return prev;
        const next = new Map(prev);
        next.set(recipeId, recipeObj);
        appStorage.saveRecipes(Array.from(next.values()), hasGenerated, userId);
        return next;
      });

      if (userId) {
        supabaseStorage.saveRecipes(userId, [recipeObj]).catch((err) => {
          console.warn('Supabase saveRecipes on favorite error:', err);
        });
      }
    }

    setFavoriteIds((prev) => {
      const next = new Set(prev);
      const isFav = next.has(recipeId);
      if (isFav) {
        next.delete(recipeId);
        showToast('Receita removida dos favoritos', 'info');
        if (userId) {
          supabaseStorage.removeFavorite(userId, recipeId).catch((err) => {
            console.warn('Supabase removeFavorite error:', err);
          });
        }
      } else {
        next.add(recipeId);
        showToast('Receita favoritada! ❤️', 'success');
        if (userId) {
          supabaseStorage.addFavorite(userId, recipeId).catch((err) => {
            console.warn('Supabase addFavorite error:', err);
          });
        }
      }
      appStorage.saveFavorites(Array.from(next), userId);
      return next;
    });
  };

  const isFavorite = (recipeId: string) => favoriteIds.has(recipeId);

  const getFavoriteRecipes = (): Recipe[] => {
    return Array.from(favoriteIds)
      .map((id) => recipeRepository.get(id))
      .filter((r): r is Recipe => Boolean(r));
  };

  const toggleSelectForPlan = (recipeId: string) => {
    setSelectedForPlanIds((prev) => {
      const next = new Set(prev);
      if (next.has(recipeId)) {
        next.delete(recipeId);
      } else {
        next.add(recipeId);
      }
      return next;
    });
  };

  const selectAllFavoritesForPlan = () => {
    setSelectedForPlanIds(new Set(Array.from(favoriteIds)));
  };

  const clearSelectionForPlan = () => {
    setSelectedForPlanIds(new Set());
  };

  const applyFavoritesToMealPlan = () => {
    const chosenRecipes: Recipe[] = [];
    selectedForPlanIds.forEach((id) => {
      const rec = recipeRepository.get(id);
      if (rec) chosenRecipes.push(rec);
    });

    if (chosenRecipes.length === 0) {
      showToast('Selecione ao menos 1 receita favorita', 'info');
      return;
    }

    const newMealPlan: MealPlanIdState = { ...emptyMealPlanIdState };
    const days: DayOfWeek[] = ['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado', 'domingo'];

    chosenRecipes.forEach((recipe, idx) => {
      if (idx < days.length) {
        newMealPlan[days[idx]] = recipe.id;
      }
    });

    setMealPlanIds(newMealPlan);
    appStorage.saveMealPlan(newMealPlan, userId);

    if (userId) {
      supabaseStorage.saveMealPlan(userId, newMealPlan).catch((err) => {
        console.warn('Supabase applyFavoritesToMealPlan error:', err);
      });
    }

    showToast('Cardápio semanal montado com suas receitas favoritas! 📅', 'success');
    setActiveTab('mealplan');
  };

  // Helper checking if recipe is assigned to any day
  const isRecipeInPlan = (recipeId: string): boolean => {
    return Object.values(mealPlanIds).includes(recipeId);
  };

  // Add Recipe directly to first vacant day (Segunda -> Domingo)
  const addToMealPlan = (recipe: Recipe): boolean => {
    if (isRecipeInPlan(recipe.id)) {
      showToast('Esta receita já está no seu cardápio!', 'info');
      return false;
    }

    const weekDays: DayOfWeek[] = [
      'segunda',
      'terca',
      'quarta',
      'quinta',
      'sexta',
      'sabado',
      'domingo',
    ];

    const nextVacantDay = weekDays.find((day) => mealPlanIds[day] === null);

    if (!nextVacantDay) {
      showToast(
        'Seu cardápio já tem 7 receitas. Remova uma para adicionar outra.',
        'info'
      );
      return false;
    }

    // Cache recipe in repository if not present
    setRecipeRepository((prev) => {
      const next = new Map(prev);
      next.set(recipe.id, recipe);
      appStorage.saveRecipes(Array.from(next.values()), hasGenerated, userId);
      return next;
    });

    // Ensure recipe is in public.recipes
    if (userId) {
      supabaseStorage.saveRecipes(userId, [recipe]).catch((err) => {
        console.warn('Supabase saveRecipes on addToMealPlan error:', err);
      });
    }

    // Assign reference ID to day
    setMealPlanIds((prev) => {
      const updated = {
        ...prev,
        [nextVacantDay]: recipe.id,
      };
      appStorage.saveMealPlan(updated, userId);
      return updated;
    });

    // Direct atomic update to public.meal_plan
    if (userId) {
      supabaseStorage.updateMealPlanDay(userId, nextVacantDay, recipe.id).catch((err) => {
        console.warn('Supabase updateMealPlanDay error:', err);
      });
    }

    showToast('Receita adicionada ao cardápio!', 'success');
    return true;
  };

  const autoAddRecipeToPlan = addToMealPlan;

  const clearMealPlan = () => {
    const empty = { ...emptyMealPlanIdState };
    setMealPlanIds(empty);
    appStorage.saveMealPlan(empty, userId);
    if (userId) {
      supabaseStorage.clearMealPlan(userId).catch((err) => {
        console.warn('Supabase clearMealPlan error:', err);
      });
    }
    showToast('Cardápio limpo com sucesso.', 'info');
  };

  const assignRecipeToDay = (day: DayOfWeek, recipe: Recipe) => {
    if (isRecipeInPlan(recipe.id)) {
      showToast('Esta receita já está no seu cardápio!', 'info');
      return;
    }

    setRecipeRepository((prev) => {
      const next = new Map(prev);
      next.set(recipe.id, recipe);
      appStorage.saveRecipes(Array.from(next.values()), hasGenerated, userId);
      return next;
    });

    if (userId) {
      supabaseStorage.saveRecipes(userId, [recipe]).catch((err) => {
        console.warn('Supabase saveRecipes on assignRecipeToDay error:', err);
      });
    }

    setMealPlanIds((prev) => {
      const updated = {
        ...prev,
        [day]: recipe.id,
      };
      appStorage.saveMealPlan(updated, userId);
      return updated;
    });

    if (userId) {
      supabaseStorage.updateMealPlanDay(userId, day, recipe.id).catch((err) => {
        console.warn('Supabase updateMealPlanDay error:', err);
      });
    }

    const dayLabel = DAYS_OF_WEEK.find((d) => d.id === day)?.label || day;
    showToast(`Receita adicionada para ${dayLabel}!`, 'success');
  };

  const removeRecipeFromDay = (day: DayOfWeek, _recipeId: string) => {
    setMealPlanIds((prev) => {
      const updated = {
        ...prev,
        [day]: null,
      };
      appStorage.saveMealPlan(updated, userId);
      return updated;
    });

    if (userId) {
      supabaseStorage.updateMealPlanDay(userId, day, null).catch((err) => {
        console.warn('Supabase updateMealPlanDay on remove error:', err);
      });
    }

    showToast('Receita removida do cardápio.', 'info');
  };

  const moveRecipeBetweenDays = (
    sourceDay: DayOfWeek,
    targetDay: DayOfWeek,
    _recipeId: string
  ) => {
    if (sourceDay === targetDay) return;

    let wasSwap = false;
    let updatedMealPlan: MealPlanIdState = { ...mealPlanIds };

    setMealPlanIds((prev) => {
      const sourceId = prev[sourceDay];
      if (!sourceId) return prev;
      const targetId = prev[targetDay];

      if (targetId) {
        wasSwap = true;
      }

      const updated: MealPlanIdState = {
        ...prev,
        [sourceDay]: targetId,
        [targetDay]: sourceId,
      };
      updatedMealPlan = updated;
      appStorage.saveMealPlan(updated, userId);
      return updated;
    });

    if (userId) {
      supabaseStorage.saveMealPlan(userId, updatedMealPlan).catch((err) => {
        console.warn('Supabase saveMealPlan on move error:', err);
      });
    }

    const sourceDayLabel =
      DAYS_OF_WEEK.find((d) => d.id === sourceDay)?.label || sourceDay;
    const targetDayLabel =
      DAYS_OF_WEEK.find((d) => d.id === targetDay)?.label || targetDay;

    if (wasSwap) {
      showToast(`Troca realizada entre ${sourceDayLabel} e ${targetDayLabel}!`, 'success');
    } else {
      showToast(`Receita movida para ${targetDayLabel}!`, 'success');
    }
  };

  const organizeMealPlan = () => {
    const currentIds = Object.values(mealPlanIds).filter((id): id is string => id !== null);

    if (currentIds.length === 0) {
      showToast('Seu cardápio ainda está vazio. Escolha algumas receitas!', 'info');
      return;
    }

    if (currentIds.length === 1) {
      showToast('Adicione mais receitas ao cardápio para que a IA possa alternar os dias!', 'info');
      return;
    }

    const currentRecipes = currentIds
      .map((id) => recipeRepository.get(id))
      .filter((r): r is Recipe => Boolean(r));

    const ordered = findBestVarietyOrder(currentRecipes);
    const weekDays: DayOfWeek[] = [
      'segunda',
      'terca',
      'quarta',
      'quinta',
      'sexta',
      'sabado',
      'domingo',
    ];

    const newPlan: MealPlanIdState = { ...emptyMealPlanIdState };

    weekDays.forEach((day, idx) => {
      if (idx < ordered.length) {
        newPlan[day] = ordered[idx].id;
      }
    });

    setMealPlanIds(newPlan);
    appStorage.saveMealPlan(newPlan, userId);

    if (userId) {
      supabaseStorage.saveMealPlan(userId, newPlan).catch((err) => {
        console.warn('Supabase saveMealPlan on organize error:', err);
      });
    }

    showToast('Cardápio reorganizado com variedade pela IA! 🤖✨', 'success');
  };

  const generateNewSuggestion = organizeMealPlan;

  const saveMealPlan = () => {
    appStorage.saveMealPlan(mealPlanIds, userId);
    if (userId) {
      supabaseStorage.saveMealPlan(userId, mealPlanIds).catch((err) => {
        console.warn('Supabase saveMealPlan error:', err);
      });
    }
    showToast('Cardápio semanal salvo com sucesso! 💾', 'success');
  };

  // Shopping list actions
  const toggleShoppingCheck = (key: string) => {
    let nextChecked = false;

    setManualShoppingItems((prev) => {
      const next = prev.map((item) => {
        if (item.id === key) {
          nextChecked = !item.checked;
          return { ...item, checked: nextChecked };
        }
        return item;
      });
      appStorage.saveShopping(next, Array.from(checkedShoppingKeys), Array.from(clearedShoppingKeys), userId);
      return next;
    });

    setCheckedShoppingKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      appStorage.saveShopping(manualShoppingItems, Array.from(next), Array.from(clearedShoppingKeys), userId);
      return next;
    });

    if (userId) {
      supabaseStorage.toggleShoppingItemChecked(userId, key, nextChecked).catch((err) => {
        console.warn('Supabase toggleShoppingItemChecked error:', err);
      });
    }
  };

  const addManualShoppingItem = (name: string, amount: string) => {
    const newItem: ShoppingItemState = {
      id: `manual_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: name.trim(),
      quantity: amount.trim() || '1 un',
      amount: amount.trim() || '1 un',
      source: 'manual',
      checked: false,
    };
    setManualShoppingItems((prev) => {
      const next = [newItem, ...prev];
      appStorage.saveShopping(next, Array.from(checkedShoppingKeys), Array.from(clearedShoppingKeys), userId);
      if (userId) {
        supabaseStorage.saveShoppingItems(userId, next).catch((err) => {
          console.warn('Supabase saveShoppingItems error:', err);
        });
      }
      return next;
    });
    showToast(`Item adicionado: ${name}`, 'success');
  };

  const removeManualShoppingItem = (id: string) => {
    setManualShoppingItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      appStorage.saveShopping(next, Array.from(checkedShoppingKeys), Array.from(clearedShoppingKeys), userId);
      if (userId) {
        supabaseStorage.saveShoppingItems(userId, next).catch((err) => {
          console.warn('Supabase saveShoppingItems error:', err);
        });
      }
      return next;
    });
  };

  const clearPurchasedShoppingItems = () => {
    const updatedManual = manualShoppingItems.filter(
      (i) => !i.checked && !checkedShoppingKeys.has(i.id)
    );
    setManualShoppingItems(updatedManual);

    const nextCleared = new Set(clearedShoppingKeys);
    checkedShoppingKeys.forEach((k) => nextCleared.add(k));
    setClearedShoppingKeys(nextCleared);

    setCheckedShoppingKeys(new Set());
    appStorage.saveShopping(updatedManual, [], Array.from(nextCleared), userId);

    if (userId) {
      supabaseStorage.saveShoppingItems(userId, updatedManual).catch((err) => {
        console.warn('Supabase saveShoppingItems error:', err);
      });
    }

    showToast('Itens comprados removidos da lista.', 'success');
  };

  // Centralized reset function for all app data
  const resetAllData = () => {
    if (ingredientsSaveTimeoutRef.current) {
      clearTimeout(ingredientsSaveTimeoutRef.current);
      ingredientsSaveTimeoutRef.current = null;
    }
    appStorage.clearAll(userId);
    setIngredientsInputState('');
    setCurrentSearchQuery('');
    setGeneratedRecipes([]);
    setHasGenerated(false);
    setFavoriteIds(new Set());
    setMealPlanIds({ ...emptyMealPlanIdState });
    setManualShoppingItems([]);
    setCheckedShoppingKeys(new Set());
    setClearedShoppingKeys(new Set());
    setRecipeRepository(new Map());

    if (userId) {
      supabaseStorage.saveIngredients(userId, '').catch((err) => {
        console.error('Supabase saveIngredients on reset error:', err);
      });
      supabaseStorage.clearMealPlan(userId).catch(console.warn);
      supabaseStorage.saveShoppingItems(userId, []).catch(console.warn);
    }

    showToast('Todos os dados foram redefinidos.', 'info');
  };

  // Attach reset function to window for testing convenience if in browser
  useEffect(() => {
    (window as any).__resetChefApp = resetAllData;
  }, [resetAllData]);

  // Compatibility stubs for legacy shopping
  const [legacyShoppingOwned, setLegacyShoppingOwned] = useState<ShoppingItem[]>([]);
  const [legacyShoppingToBuy, setLegacyShoppingToBuy] = useState<ShoppingItem[]>([]);

  const toggleShoppingItem = (id: string, isOwned: boolean) => {
    if (isOwned) {
      setLegacyShoppingOwned((prev) =>
        prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
      );
    } else {
      setLegacyShoppingToBuy((prev) =>
        prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
      );
    }
  };

  const addShoppingItem = (name: string, amount: string, isOwned: boolean) => {
    if (isOwned) {
      setLegacyShoppingOwned((prev) => [
        { id: `custom-${Date.now()}`, name, amount, isOwned: true, checked: false },
        ...prev,
      ]);
    } else {
      addManualShoppingItem(name, amount);
    }
  };

  const deleteShoppingItem = (id: string, isOwned: boolean) => {
    if (isOwned) {
      setLegacyShoppingOwned((prev) => prev.filter((i) => i.id !== id));
    } else {
      removeManualShoppingItem(id);
    }
  };

  // REAL GEMINI RECIPE GENERATION ENGINE
  const handleGenerateIdeas = async (customInput?: string) => {
    const raw = customInput !== undefined ? customInput : ingredientsInput;
    if (!raw.trim()) {
      showToast('Por favor, informe ao menos um ingrediente.', 'info');
      return;
    }

    const trimmed = raw.trim();
    // 1. Cancel any pending debounce timer immediately
    if (ingredientsSaveTimeoutRef.current) {
      clearTimeout(ingredientsSaveTimeoutRef.current);
      ingredientsSaveTimeoutRef.current = null;
    }

    // 2. Update local state and purely local storage cache
    setCurrentSearchQuery(trimmed);
    setIngredientsInputState(trimmed);
    appStorage.saveIngredients(trimmed, trimmed, userId);

    // 3. Perform and await ONE single remote sync to Supabase before proceeding
    if (userId) {
      try {
        await supabaseStorage.saveIngredients(userId, trimmed);
      } catch (err) {
        console.error('Supabase saveIngredients on generate error:', err);
      }
    }

    setIsGenerating(true);
    setGenerationError(null);
    setActiveTab('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const response = await fetch('/api/generate-recipes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ ingredients: trimmed }),
      });

      if (!response.ok) {
        let errMessage = 'Falha ao gerar receitas com o Chef.';
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            errMessage = errData.error;
          }
        } catch {}
        throw new Error(errMessage);
      }

      const data = await response.json();

      if (!data || !Array.isArray(data.recipes) || data.recipes.length === 0) {
        throw new Error('Nenhuma receita culinária foi retornada pela IA.');
      }

      // Convert raw Gemini response into typed Recipe entities with stable IDs
      const formattedList: Recipe[] = data.recipes.map(
        (rawItem: GeminiRecipeRaw, index: number) => {
          return formatGeminiRecipe(rawItem, index);
        }
      );

      // Register all generated recipes in recipeRepository
      setRecipeRepository((prev) => {
        const next = new Map(prev);
        formattedList.forEach((r) => next.set(r.id, r));
        return next;
      });

      setGeneratedRecipes(formattedList);
      setHasGenerated(true);

      const activeIds = formattedList.map((r) => r.id);

      // Section 2: Persist generated recipes with userId in Supabase and local cache
      appStorage.saveRecipes(formattedList, true, userId);
      appStorage.saveActiveGenerationIds(activeIds, userId);
      if (userId) {
        supabaseStorage.saveRecipes(userId, formattedList).catch((err) => {
          console.warn('Supabase saveRecipes error:', err);
        });
      }

      showToast('16 ideias de receitas preparadas com sucesso pelo Chef!', 'success');
    } catch (err: any) {
      console.error('Error generating recipes:', err);
      const msg =
        err.message ||
        'Não foi possível gerar as receitas no momento. Tente novamente.';
      setGenerationError(msg);
      showToast(msg, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const retryGeneration = () => {
    handleGenerateIdeas();
  };

  const startNewSearch = () => {
    setGeneratedRecipes([]);
    setHasGenerated(false);
    setIngredientsInputState('');
    setCurrentSearchQuery('');
    setActiveTab('home');

    appStorage.saveActiveGenerationIds([], userId);
    appStorage.saveIngredients('', '', userId);
    if (userId) {
      supabaseStorage.saveIngredients(userId, '').catch(() => {});
    }
  };

  return (
    <ChefContext.Provider
      value={{
        activeTab,
        setActiveTab,
        ingredientsInput,
        setIngredientsInput,
        recipes: generatedRecipes,
        generatedRecipes,
        hasGenerated,
        startNewSearch,
        isGenerating,
        generationError,
        activeRecipe,
        openRecipe,
        closeRecipe,
        favoriteIds,
        toggleFavorite,
        isFavorite,
        getFavoriteRecipes,
        recipeRepository,
        selectedForPlanIds,
        toggleSelectForPlan,
        selectAllFavoritesForPlan,
        clearSelectionForPlan,
        applyFavoritesToMealPlan,
        mealPlan: mealPlanIds,
        mealPlanIds,
        weeklyPlan,
        assignRecipeToDay,
        addToMealPlan,
        autoAddRecipeToPlan,
        isRecipeInPlan,
        clearMealPlan,
        removeRecipeFromDay,
        moveRecipeBetweenDays,
        organizeMealPlan,
        generateNewSuggestion,
        saveMealPlan,
        shoppingOwned: legacyShoppingOwned,
        shoppingToBuy: legacyShoppingToBuy,
        toggleShoppingItem,
        addShoppingItem,
        deleteShoppingItem,
        manualShoppingItems,
        addManualShoppingItem,
        removeManualShoppingItem,
        checkedShoppingKeys,
        toggleShoppingCheck,
        clearedShoppingKeys,
        clearPurchasedShoppingItems,
        resetAllData,
        toast,
        showToast,
        handleGenerateIdeas,
        currentSearchQuery,
        retryGeneration,
        isSupabaseConfigured,
      }}
    >
      {children}
    </ChefContext.Provider>
  );
};

export const useChef = () => {
  const context = useContext(ChefContext);
  if (!context) {
    throw new Error('useChef must be used within a ChefProvider');
  }
  return context;
};
