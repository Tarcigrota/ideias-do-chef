export type RecipeCategory = 'pratica' | 'facil' | 'diferentona' | 'elaborada';

export type RecipeDifficultyRaw = 'facil' | 'media' | 'dificil';

export interface IngredientDetail {
  name: string;
  quantity: string;
}

export interface GeminiRecipeRaw {
  id: string;
  category: RecipeCategory;
  name: string;
  description: string;
  difficulty: RecipeDifficultyRaw;
  preparation_time_minutes: number;
  servings: number;
  available_ingredients: IngredientDetail[];
  additional_ingredients: IngredientDetail[];
  basic_pantry_ingredients: IngredientDetail[];
  steps: string[];
}

export interface Recipe {
  id: string;
  name: string;
  title: string;
  category: RecipeCategory;
  categoryName: string;
  categoryEmoji: string;
  categoryTagline: string;
  description: string;
  difficulty: string;
  difficultyRaw: RecipeDifficultyRaw;
  preparation_time_minutes: number;
  timeMinutes: number;
  servings: number;
  available_ingredients: IngredientDetail[];
  additional_ingredients: IngredientDetail[];
  basic_pantry_ingredients: IngredientDetail[];
  steps: string[];
  instructions: string[];
  ownedIngredients: string[];
  extraIngredients: string[];
  pantryIngredients: string[];
  chefTips?: string;
  imageAlt?: string;
}

export type DayOfWeek =
  | 'segunda'
  | 'terca'
  | 'quarta'
  | 'quinta'
  | 'sexta'
  | 'sabado'
  | 'domingo';

export interface DayInfo {
  id: DayOfWeek;
  label: string;
  shortLabel: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  amount: string;
  isOwned: boolean;
  checked: boolean;
  category?: string;
  recipeSource?: string;
}

export type ActiveTab = 'home' | 'results' | 'favorites' | 'mealplan' | 'shopping';
