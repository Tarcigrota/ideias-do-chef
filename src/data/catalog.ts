import type { DayOfWeek, MealPlan, RecipeCategory, RecipeDifficulty } from '../types';

export const DAYS: { id: DayOfWeek; label: string }[] = [
  { id: 'segunda', label: 'Segunda' },
  { id: 'terca', label: 'Terça' },
  { id: 'quarta', label: 'Quarta' },
  { id: 'quinta', label: 'Quinta' },
  { id: 'sexta', label: 'Sexta' },
  { id: 'sabado', label: 'Sábado' },
  { id: 'domingo', label: 'Domingo' },
];

export const EMPTY_MEAL_PLAN: MealPlan = {
  segunda: null,
  terca: null,
  quarta: null,
  quinta: null,
  sexta: null,
  sabado: null,
  domingo: null,
};

export const CATEGORIES: { id: RecipeCategory; name: string; emoji: string; description: string }[] = [
  {
    id: 'pratica',
    name: 'Práticas',
    emoji: '⚡',
    description: 'Pouca louça e prontas em até 20 minutos.',
  },
  {
    id: 'facil',
    name: 'Fáceis',
    emoji: '😊',
    description: 'Comida caseira que dá certo de primeira.',
  },
  {
    id: 'diferentona',
    name: 'Diferentonas',
    emoji: '🤪',
    description: 'Combinações criativas para fugir da rotina.',
  },
  {
    id: 'elaborada',
    name: 'Elaboradas',
    emoji: '👨‍🍳',
    description: 'Mais caprichadas, para cozinhar com calma.',
  },
];

export const DIFFICULTY_LABELS: Record<RecipeDifficulty, string> = {
  facil: 'Fácil',
  media: 'Média',
  dificil: 'Difícil',
};

export const SUGGESTED_INGREDIENTS = [
  'Peito de frango',
  'Cenoura',
  'Arroz',
  'Tomate',
  'Ovos',
  'Batata',
  'Queijo',
  'Cebola',
  'Macarrão',
  'Carne moída',
  'Alho',
  'Abobrinha',
];
