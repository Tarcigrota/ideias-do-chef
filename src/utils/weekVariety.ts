import type { Recipe } from '../types';
import { stripAccents } from './text';

const THEMES: [theme: string, pattern: RegExp][] = [
  ['frango', /\bfrangos?\b/],
  ['carne', /\b(carnes?|bifes?|costelas?)\b/],
  ['peixe', /\b(peixes?|salmao|atum|camarao|camaroes)\b/],
  ['massa', /\b(massas?|macarrao|espaguete|lasanha)\b/],
  ['arroz', /\b(arroz|risoto)\b/],
  ['ovo', /\b(ovos?|omeletes?)\b/],
  ['legume', /\b(legumes?|saladas?|vegetais)\b/],
];

function themeOf(recipe: Recipe): string | null {
  const text = stripAccents(recipe.name);
  return THEMES.find(([, pattern]) => pattern.test(text))?.[0] ?? null;
}

const isQuick = (recipe: Recipe) => recipe.category === 'pratica' || recipe.category === 'facil';

/** Quanto maior, mais diferentes são duas receitas em dias seguidos. */
function contrast(a: Recipe, b: Recipe): number {
  const theme = themeOf(a);
  let score = a.category === b.category ? -50 : 25;
  if (a.category === 'elaborada' && b.category === 'elaborada') score -= 80;
  if (isQuick(a) !== isQuick(b)) score += 20;
  if (theme && theme === themeOf(b)) score -= 45;
  if (Math.abs(a.preparation_time_minutes - b.preparation_time_minutes) >= 15) score += 15;
  return score;
}

function permutations<T>(items: T[]): T[][] {
  if (items.length <= 1) return [items];
  return items.flatMap((item, index) =>
    permutations(items.filter((_, other) => other !== index)).map((rest) => [item, ...rest]),
  );
}

/** Testa todas as ordens possíveis (no máximo 7 receitas) e devolve a mais variada. */
export function orderByVariety(recipes: Recipe[]): Recipe[] {
  const contrasts = recipes.map((a) => recipes.map((b) => contrast(a, b)));
  let best = recipes.map((_, index) => index);
  let bestScore = -Infinity;

  for (const order of permutations(best)) {
    const score = order.slice(1).reduce((sum, next, i) => sum + contrasts[order[i]][next], 0);
    // O sorteio desempata, para o botão poder trazer outra ordem igualmente boa.
    const tieBreaker = Math.random();
    if (score + tieBreaker > bestScore) {
      best = order;
      bestScore = score + tieBreaker;
    }
  }

  return best.map((index) => recipes[index]);
}
