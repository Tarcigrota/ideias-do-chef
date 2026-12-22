export type RecipeCategory = 'pratica' | 'facil' | 'diferentona' | 'elaborada';

export type RecipeDifficulty = 'facil' | 'media' | 'dificil';

export interface Ingredient {
  name: string;
  quantity: string;
}

/** Mesmos nomes de campo do Gemini e da tabela `recipes`, para não precisar converter. */
export interface Recipe {
  id: string;
  category: RecipeCategory;
  name: string;
  description: string;
  difficulty: RecipeDifficulty;
  preparation_time_minutes: number;
  servings: number;
  available_ingredients: Ingredient[];
  additional_ingredients: Ingredient[];
  basic_pantry_ingredients: Ingredient[];
  steps: string[];
}

export type DayOfWeek = 'segunda' | 'terca' | 'quarta' | 'quinta' | 'sexta' | 'sabado' | 'domingo';

/** Id da receita escolhida para cada dia. */
export type MealPlan = Record<DayOfWeek, string | null>;

export interface ManualItem {
  id: string;
  name: string;
  quantity: string;
  checked: boolean;
}

export type Tab = 'home' | 'favorites' | 'mealplan' | 'shopping';
