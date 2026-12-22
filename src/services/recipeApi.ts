import { supabase } from '../lib/supabase';
import type { Recipe } from '../types';
import { parseRecipe } from '../utils/recipe';
import { createId } from '../utils/text';

const FALLBACK_ERROR = 'Não conseguimos falar com o Chef agora. Confira sua conexão e tente de novo.';

/** Pede as receitas ao servidor. O erro lançado já traz uma mensagem pronta para a tela. */
export async function fetchRecipeIdeas(ingredients: string[]): Promise<Recipe[]> {
  const session = await supabase?.auth.getSession();
  const token = session?.data.session?.access_token;

  const response = await fetch('/api/generate-recipes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ ingredients: ingredients.join(', ') }),
  }).catch(() => null);

  const body = await response?.json().catch(() => null);
  if (!response?.ok) throw new Error(body?.error ?? FALLBACK_ERROR);

  const recipes = (body?.recipes ?? [])
    .map((raw: unknown) => parseRecipe(raw, createId('recipe')))
    .filter(Boolean) as Recipe[];

  if (recipes.length === 0) throw new Error(FALLBACK_ERROR);
  return recipes;
}
