import { EMPTY_MEAL_PLAN } from '../data/catalog';
import type { DayOfWeek, ManualItem, MealPlan, Recipe } from '../types';
import { parseRecipe } from '../utils/recipe';
import { EMPTY_USER_DATA, indexById, savedRecipeIds, type UserData } from './userData';

const cacheKey = (userId: string) => `ideias_chef_app_state_v2_${userId}`;

function readItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function readJson(key: string): any {
  try {
    return JSON.parse(readItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function writeItem(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    // Navegação privada ou armazenamento cheio: a conta continua sendo a fonte principal.
    console.warn('Não foi possível salvar no aparelho:', error);
  }
}

/** Cópia no aparelho: abre rápido e continua disponível se a conta não responder. */
export function loadFromDevice(userId: string): UserData {
  return { ...EMPTY_USER_DATA, ...readJson(cacheKey(userId)) };
}

export function saveToDevice(userId: string, data: UserData) {
  const recipes = savedRecipeIds(data)
    .map((id) => data.recipes[id])
    .filter(Boolean);
  writeItem(cacheKey(userId), JSON.stringify({ ...data, recipes: indexById(recipes) }));
}

/* Dados de versões antigas do app, usadas antes de existir login. */

const PRE_LOGIN_KEY = 'ideias_chef_app_state_v1';
const importedKey = (userId: string) => `ideias_chef_migration_resolved_${userId}`;

export type PreLoginData = Pick<UserData, 'recipes' | 'favorites' | 'mealPlan' | 'manualItems'>;

function toManualItem(raw: any): ManualItem {
  return {
    id: raw.id,
    name: raw.name,
    quantity: raw.quantity ?? raw.amount ?? '',
    checked: Boolean(raw.checked),
  };
}

/** Formato mais antigo de todos: o cardápio guardava a receita inteira em cada dia. */
function readFirstVersion() {
  const plan: Record<string, any[]> = readJson('ideias_chef_weekly_plan') ?? {};
  const planned = Object.entries(plan).filter(([, recipes]) => recipes?.[0]);

  return {
    recipes: planned.map(([, [recipe]]) => recipe),
    mealPlan: Object.fromEntries(planned.map(([day, [recipe]]) => [day, recipe.id])),
    favorites: readJson('ideias_chef_favorites') ?? [],
    manualShoppingItems: readJson('ideias_chef_manual_shopping') ?? [],
  };
}

export function loadPreLoginData(userId: string): PreLoginData | null {
  if (readItem(importedKey(userId))) return null;

  const stored = readJson(PRE_LOGIN_KEY) ?? readFirstVersion();
  const parsed = (stored.recipes ?? []).map((raw: unknown) => parseRecipe(raw));
  const recipes = indexById(parsed.filter(Boolean) as Recipe[]);

  const mealPlan: MealPlan = { ...EMPTY_MEAL_PLAN };
  for (const day of Object.keys(mealPlan) as DayOfWeek[]) {
    const id = stored.mealPlan?.[day];
    if (id && recipes[id]) mealPlan[day] = id;
  }

  const data: PreLoginData = {
    recipes,
    mealPlan,
    favorites: (stored.favorites ?? []).filter((id: string) => recipes[id]),
    manualItems: (stored.manualShoppingItems ?? []).map(toManualItem),
  };
  const isEmpty = savedRecipeIds(data).length === 0 && data.manualItems.length === 0;
  return isEmpty ? null : data;
}

export function markPreLoginDataResolved(userId: string, outcome: 'migrated' | 'dismissed') {
  writeItem(importedKey(userId), outcome);
}
