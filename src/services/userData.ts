import { EMPTY_MEAL_PLAN } from '../data/catalog';
import type { ManualItem, MealPlan, Recipe } from '../types';

/** Tudo o que a pessoa guarda no app. */
export interface UserData {
  recipes: Record<string, Recipe>;
  favorites: string[];
  mealPlan: MealPlan;
  manualItems: ManualItem[];
  /** Ingredientes do cardápio já comprados. */
  checkedKeys: string[];
  /** Comprados que também foram tirados da lista. Fica só no aparelho. */
  clearedKeys: string[];
}

export const EMPTY_USER_DATA: UserData = {
  recipes: {},
  favorites: [],
  mealPlan: EMPTY_MEAL_PLAN,
  manualItems: [],
  checkedKeys: [],
  clearedKeys: [],
};

export function indexById(recipes: Recipe[]): Record<string, Recipe> {
  return Object.fromEntries(recipes.map((recipe) => [recipe.id, recipe]));
}

/** Receitas citadas nos favoritos ou no cardápio. As demais não precisam ficar no aparelho. */
export function savedRecipeIds({ favorites, mealPlan }: Pick<UserData, 'favorites' | 'mealPlan'>): string[] {
  const planned = Object.values(mealPlan).filter((id): id is string => id !== null);
  return [...new Set([...favorites, ...planned])];
}
