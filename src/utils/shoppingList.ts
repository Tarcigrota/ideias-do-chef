import type { Ingredient, Recipe } from '../types';
import { sumQuantities } from './quantity';
import { stripAccents } from './text';

export interface ShoppingItem {
  /** Nome normalizado: identifica o mesmo ingrediente em receitas diferentes. */
  key: string;
  name: string;
  quantity: string;
  recipeNames: string[];
}

export interface ShoppingList {
  toBuy: ShoppingItem[];
  pantry: ShoppingItem[];
  owned: ShoppingItem[];
}

const PANTRY_STAPLES = new Set([
  'agua',
  'sal',
  'sal grosso',
  'sal refinado',
  'pimenta',
  'pimenta do reino',
  'oleo',
  'oleo vegetal',
  'oleo de soja',
  'oleo de milho',
  'azeite',
  'azeite de oliva',
  'alho',
  'vinagre',
  'acucar',
  'manteiga',
  'oregano',
]);

/** Preparo e estado não mudam o que se compra: "tomates maduros picados" é "tomate". */
const PREPARATION = new RegExp(
  '(^|\\s)(' +
    [
      '(maduro|fresco|picado|picadinho|ralado|amassado|cozido|cortado|fatiado|desfiado)s?',
      '(madura|fresca|picada|picadinha|ralada|amassada|cozida|cortada|fatiada|desfiada)s?',
      'em (tiras|cubos|cubinhos|rodelas|fatias|pedacos)',
      '(dentes?|cabecas?|folhas?|unidades?) de',
    ].join('|') +
    ')(?=\\s|$)',
  'g',
);

function toSingular(word: string): string {
  if (/(oes|aes)$/.test(word)) return word.replace(/(oes|aes)$/, 'ao');
  if (word.length > 3 && /[aeo]s$/.test(word)) return word.slice(0, -1);
  return word;
}

export function ingredientKey(name: string): string {
  const base = stripAccents(name)
    .replace(/\(.*?\)/g, ' ')
    .replace(/[-,]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const simplified = base.replace(PREPARATION, '').trim() || base;
  return simplified.split(' ').map(toSingular).join(' ');
}

interface Group {
  name: string;
  quantities: string[];
  recipeNames: Set<string>;
}

function addTo(groups: Map<string, Group>, { name, quantity }: Ingredient, recipeName: string) {
  const key = ingredientKey(name);
  const group = groups.get(key) ?? { name, quantities: [], recipeNames: new Set<string>() };
  if (quantity) group.quantities.push(quantity);
  group.recipeNames.add(recipeName);
  groups.set(key, group);
}

function toItems(groups: Map<string, Group>): ShoppingItem[] {
  return [...groups].map(([key, { name, quantities, recipeNames }]) => ({
    key,
    name: name.charAt(0).toUpperCase() + name.slice(1),
    quantity: sumQuantities(quantities),
    recipeNames: [...recipeNames],
  }));
}

/** Junta os ingredientes das receitas do cardápio em: comprar, conferir na despensa e já tem. */
export function buildShoppingList(recipes: Recipe[]): ShoppingList {
  const toBuy = new Map<string, Group>();
  const pantry = new Map<string, Group>();
  const owned = new Map<string, Group>();

  for (const recipe of recipes) {
    for (const item of recipe.available_ingredients) addTo(owned, item, recipe.name);
  }

  const isOwned = (item: Ingredient) => owned.has(ingredientKey(item.name));

  for (const recipe of recipes) {
    for (const item of recipe.additional_ingredients) {
      const isStaple = PANTRY_STAPLES.has(ingredientKey(item.name));
      addTo(isOwned(item) ? owned : isStaple ? pantry : toBuy, item, recipe.name);
    }
    for (const item of recipe.basic_pantry_ingredients) {
      addTo(isOwned(item) ? owned : pantry, item, recipe.name);
    }
  }

  return { toBuy: toItems(toBuy), pantry: toItems(pantry), owned: toItems(owned) };
}
