import { useState } from 'react';
import { fetchRecipeIdeas } from '../services/recipeApi';
import type { Recipe } from '../types';
import { capitalize, stripAccents } from '../utils/text';

type SearchView = 'form' | 'loading' | 'results' | 'error';

export function useRecipeSearch() {
  const [view, setView] = useState<SearchView>('form');
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [results, setResults] = useState<{ recipes: Recipe[]; ingredients: string[] } | null>(null);
  const [error, setError] = useState('');

  /** Aceita vários de uma vez, separados por vírgula, e ignora repetidos. */
  function mergeIngredients(text: string): string[] {
    const merged = [...ingredients];
    for (const name of text.split(/[,;\n]+/).map((part) => capitalize(part.trim()))) {
      const isRepeated = merged.some((other) => stripAccents(other) === stripAccents(name));
      if (name && !isRepeated) merged.push(name);
    }
    return merged;
  }

  function addIngredients(text: string) {
    setIngredients(mergeIngredients(text));
  }

  function removeIngredient(name: string) {
    setIngredients(ingredients.filter((other) => other !== name));
  }

  /** pendingText é o que ainda está no campo, sem ter sido adicionado. */
  async function search(pendingText = '') {
    const used = mergeIngredients(pendingText);
    if (used.length === 0) return;

    setIngredients(used);
    setView('loading');
    window.scrollTo({ top: 0 });

    try {
      const recipes = await fetchRecipeIdeas(used);
      setResults({ recipes, ingredients: used });
      setView('results');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
      setView('error');
    }
  }

  return {
    view,
    setView,
    ingredients,
    addIngredients,
    removeIngredient,
    clearIngredients: () => setIngredients([]),
    results,
    error,
    search,
  };
}
