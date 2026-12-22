import { CATEGORIES } from '../data/catalog';
import type { Ingredient, Recipe, RecipeCategory, RecipeDifficulty } from '../types';
import { stripAccents } from './text';

const DIFFICULTIES: RecipeDifficulty[] = ['facil', 'media', 'dificil'];

function parseIngredients(raw: unknown): Ingredient[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item?.name)
    .map((item) => ({ name: String(item.name), quantity: String(item.quantity ?? '') }));
}

/**
 * Porta de entrada única para receitas vindas do Gemini, do banco ou do aparelho.
 * Devolve null quando falta o essencial.
 */
export function parseRecipe(raw: any, id: string = raw?.id): Recipe | null {
  const category = CATEGORIES.find((c) => c.id === raw?.category)?.id as RecipeCategory | undefined;
  if (!id || !raw?.name || !category) return null;

  // Registros antigos guardam a dificuldade como exibida ("Fácil").
  const difficulty = stripAccents(String(raw.difficulty ?? '')) as RecipeDifficulty;

  return {
    id,
    category,
    name: raw.name,
    description: raw.description ?? '',
    difficulty: DIFFICULTIES.includes(difficulty) ? difficulty : 'facil',
    preparation_time_minutes: Number(raw.preparation_time_minutes) || 30,
    servings: Number(raw.servings) || 2,
    available_ingredients: parseIngredients(raw.available_ingredients),
    additional_ingredients: parseIngredients(raw.additional_ingredients),
    basic_pantry_ingredients: parseIngredients(raw.basic_pantry_ingredients),
    steps: Array.isArray(raw.steps) ? raw.steps : [],
  };
}

export function recipeToText(recipe: Recipe): string {
  const ingredients = [
    ...recipe.available_ingredients,
    ...recipe.additional_ingredients,
    ...recipe.basic_pantry_ingredients,
  ].map((item) => (item.quantity ? `- ${item.name}: ${item.quantity}` : `- ${item.name}`));

  return [
    `*${recipe.name}*`,
    `${recipe.preparation_time_minutes} min, serve ${recipe.servings}`,
    '',
    '*Ingredientes*',
    ...ingredients,
    '',
    '*Modo de preparo*',
    ...recipe.steps.map((step, index) => `${index + 1}. ${step}`),
  ].join('\n');
}
