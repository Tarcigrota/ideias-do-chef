import { EMPTY_MEAL_PLAN } from '../data/catalog';
import { supabase } from '../lib/supabase';
import type { DayOfWeek, ManualItem, MealPlan, Recipe } from '../types';
import { parseRecipe } from '../utils/recipe';
import { indexById, savedRecipeIds, type UserData } from './userData';

/** Os ids vão na URL da consulta, então são pedidos em blocos. */
const IDS_PER_REQUEST = 50;

function table(name: 'recipes' | 'favorites' | 'meal_plan' | 'shopping_items') {
  if (!supabase) throw new Error('Supabase não configurado.');
  return supabase.from(name);
}

async function run<T>(query: PromiseLike<{ data: T; error: unknown }>): Promise<T> {
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

/* Leitura */

async function loadRecipes(userId: string, ids: string[]): Promise<Recipe[]> {
  const requests = [];
  for (let start = 0; start < ids.length; start += IDS_PER_REQUEST) {
    const block = ids.slice(start, start + IDS_PER_REQUEST);
    requests.push(run(table('recipes').select('*').eq('user_id', userId).in('id', block)));
  }
  const rows = (await Promise.all(requests)).flat();
  return rows.map((row) => parseRecipe(row)).filter(Boolean) as Recipe[];
}

/** Lança erro se qualquer parte falhar: dados pela metade não podem substituir os do aparelho. */
export async function loadAccount(userId: string): Promise<Omit<UserData, 'clearedKeys'>> {
  const [favoriteRows, planRows, shoppingRows] = await Promise.all([
    run(table('favorites').select('recipe_id').eq('user_id', userId).order('created_at')),
    run(table('meal_plan').select('day_of_week, recipe_id').eq('user_id', userId)),
    run(table('shopping_items').select('*').eq('user_id', userId).order('created_at')),
  ]);

  const favorites = (favoriteRows ?? []).map((row) => row.recipe_id as string);
  const mealPlan: MealPlan = { ...EMPTY_MEAL_PLAN };
  for (const row of planRows ?? []) mealPlan[row.day_of_week as DayOfWeek] = row.recipe_id;

  const items = shoppingRows ?? [];
  return {
    favorites,
    mealPlan,
    recipes: indexById(await loadRecipes(userId, savedRecipeIds({ favorites, mealPlan }))),
    manualItems: items
      .filter((row) => row.source === 'manual')
      .map(({ id, name, quantity, checked }) => ({ id, name, quantity: quantity ?? '', checked })),
    checkedKeys: items
      .filter((row) => row.source === 'recipe' && row.checked)
      .map((row) => ingredientKeyFromRow(userId, row.id)),
  };
}

/* Receitas e favoritos */

export async function saveRecipes(userId: string, recipes: Recipe[]) {
  if (recipes.length === 0) return;
  await run(table('recipes').upsert(recipes.map((recipe) => ({ ...recipe, user_id: userId }))));
}

export async function addFavorite(userId: string, recipe: Recipe) {
  await saveRecipes(userId, [recipe]);
  await run(
    table('favorites').upsert({ user_id: userId, recipe_id: recipe.id }, { onConflict: 'user_id,recipe_id' }),
  );
}

export async function removeFavorite(userId: string, recipeId: string) {
  await run(table('favorites').delete().eq('user_id', userId).eq('recipe_id', recipeId));
}

/* Cardápio */

/** Grava só os dias informados. null esvazia o dia. */
export async function saveMealPlanDays(userId: string, days: Partial<MealPlan>) {
  const entries = Object.entries(days);
  const filled = entries
    .filter(([, recipeId]) => recipeId)
    .map(([day, recipeId]) => ({ user_id: userId, day_of_week: day, recipe_id: recipeId }));
  const emptied = entries.filter(([, recipeId]) => !recipeId).map(([day]) => day);

  if (filled.length > 0) {
    await run(table('meal_plan').upsert(filled, { onConflict: 'user_id,day_of_week' }));
  }
  if (emptied.length > 0) {
    await run(table('meal_plan').delete().eq('user_id', userId).in('day_of_week', emptied));
  }
}

/* Lista de compras: itens avulsos e as marcações feitas nos ingredientes do cardápio */

/** O id da tabela é único entre todas as contas, por isso leva o usuário junto. */
const ingredientRowId = (userId: string, key: string) => `recipe_${userId}_${key}`;
/** Formato da primeira versão, ainda presente em contas antigas. */
const oldIngredientRowId = (key: string) => `recipe_${key}`;

function ingredientKeyFromRow(userId: string, id: string): string {
  const prefix = ingredientRowId(userId, '');
  return id.slice(id.startsWith(prefix) ? prefix.length : oldIngredientRowId('').length);
}

async function deleteShoppingRows(userId: string, ids: string[]) {
  if (ids.length === 0) return;
  await run(table('shopping_items').delete().eq('user_id', userId).in('id', ids));
}

export async function saveManualItems(userId: string, items: ManualItem[]) {
  if (items.length === 0) return;
  await run(
    table('shopping_items').upsert(items.map((item) => ({ ...item, user_id: userId, source: 'manual' }))),
  );
}

export const deleteManualItems = deleteShoppingRows;

export async function checkIngredient(userId: string, key: string) {
  await run(
    table('shopping_items').upsert({
      id: ingredientRowId(userId, key),
      user_id: userId,
      name: key,
      source: 'recipe',
      checked: true,
    }),
  );
}

export async function uncheckIngredients(userId: string, keys: string[]) {
  const ids = keys.flatMap((key) => [ingredientRowId(userId, key), oldIngredientRowId(key)]);
  await deleteShoppingRows(userId, ids);
}
