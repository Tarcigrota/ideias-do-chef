import { GeminiRecipeRaw, Recipe, RecipeCategory } from '../types';
import { CATEGORY_DETAILS } from '../data/mockRecipes';

const CATEGORY_TAGLINES: Record<RecipeCategory, string> = {
  pratica: 'Rápida e com pouca louça',
  facil: 'Gostosa e sem complicação',
  diferentona: 'Combinação criativa e diferente',
  elaborada: 'Receita caprichada para fazer com calma',
};

const DIFFICULTY_MAP: Record<string, string> = {
  facil: 'Fácil',
  media: 'Média',
  dificil: 'Difícil',
};

export function formatGeminiRecipe(raw: GeminiRecipeRaw, index?: number): Recipe {
  const categoryInfo = CATEGORY_DETAILS[raw.category] || CATEGORY_DETAILS.pratica;
  const difficultyDisplay = DIFFICULTY_MAP[raw.difficulty] || 'Fácil';

  const ownedFormatted = (raw.available_ingredients || []).map((i) =>
    i.quantity ? `${i.name} (${i.quantity})` : i.name
  );

  const extraFormatted = (raw.additional_ingredients || []).map((i) =>
    i.quantity ? `${i.name} (${i.quantity})` : i.name
  );

  const pantryFormatted = (raw.basic_pantry_ingredients || []).map((i) =>
    i.quantity ? `${i.name} (${i.quantity})` : i.name
  );

  // Generate a permanent, globally unique recipe ID via crypto.randomUUID()
  const uniqueId = `recipe_${typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}_${index ?? 0}_${Math.random().toString(36).substring(2, 9)}`}`;

  return {
    id: uniqueId,
    name: raw.name,
    title: raw.name,
    category: raw.category,
    categoryName: categoryInfo.name,
    categoryEmoji: categoryInfo.emoji,
    categoryTagline: CATEGORY_TAGLINES[raw.category] || categoryInfo.description,
    description: raw.description,
    difficulty: difficultyDisplay,
    difficultyRaw: raw.difficulty,
    preparation_time_minutes: raw.preparation_time_minutes,
    timeMinutes: raw.preparation_time_minutes,
    servings: raw.servings || 2,
    available_ingredients: raw.available_ingredients || [],
    additional_ingredients: raw.additional_ingredients || [],
    basic_pantry_ingredients: raw.basic_pantry_ingredients || [],
    steps: raw.steps || [],
    instructions: raw.steps || [],
    ownedIngredients: ownedFormatted,
    extraIngredients: extraFormatted,
    pantryIngredients: pantryFormatted,
  };
}
