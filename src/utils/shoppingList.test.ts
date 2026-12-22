import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Ingredient, Recipe } from '../types';
import { sumQuantities } from './quantity';
import { parseRecipe } from './recipe';
import { buildShoppingList, ingredientKey } from './shoppingList';
import { orderByVariety } from './weekVariety';

const item = (name: string, quantity = ''): Ingredient => ({ name, quantity });

function recipe(fields: Partial<Recipe>): Recipe {
  return { ...parseRecipe({ id: 'r', name: 'Receita', category: 'facil' })!, ...fields };
}

test('soma medidas iguais e converte para kg', () => {
  assert.equal(sumQuantities(['600 g', '1 kg']), '1,6 kg');
  assert.equal(sumQuantities(['1.500 g', '500g']), '2 kg');
  assert.equal(sumQuantities(['1 dente', '2 dentes']), '3 dentes');
});

test('entende frações', () => {
  assert.equal(sumQuantities(['1/2 xícara', '1/2 xícara']), '1 xícara');
  assert.equal(sumQuantities(['1 e 1/2 xícara', '1½ xícara']), '3 xícaras');
});

test('não mistura medidas diferentes', () => {
  assert.equal(
    sumQuantities(['2 colheres de sopa', '1 colher de chá']),
    '2 colheres de sopa + 1 colher de chá',
  );
  assert.equal(sumQuantities(['a gosto', 'a gosto']), 'a gosto');
});

test('reconhece o mesmo ingrediente escrito de outro jeito', () => {
  assert.equal(ingredientKey('Tomates maduros picados'), ingredientKey('tomate'));
  assert.equal(ingredientKey('Dentes de alho'), ingredientKey('Alho'));
  assert.equal(ingredientKey('Limões'), ingredientKey('limão'));
  assert.notEqual(ingredientKey('Creme de leite'), ingredientKey('Leite'));
  assert.notEqual(ingredientKey('Queijo muçarela'), ingredientKey('Queijo parmesão'));
});

test('ter leite não tira o creme de leite da lista', () => {
  const { toBuy } = buildShoppingList([
    recipe({ available_ingredients: [item('Leite')], additional_ingredients: [item('Creme de leite')] }),
  ]);
  assert.deepEqual(
    toBuy.map(({ name }) => name),
    ['Creme de leite'],
  );
});

test('salsicha e alho-poró não são básicos da despensa', () => {
  const { toBuy, pantry } = buildShoppingList([
    recipe({ additional_ingredients: [item('Salsicha'), item('Alho-poró'), item('Alho')] }),
  ]);
  assert.deepEqual(
    toBuy.map(({ name }) => name),
    ['Salsicha', 'Alho-poró'],
  );
  assert.deepEqual(
    pantry.map(({ name }) => name),
    ['Alho'],
  );
});

test('junta receitas e separa pratos parecidos na semana', () => {
  const chicken = (id: string) => recipe({ id, name: `Frango ${id}`, category: 'facil' });
  const other = recipe({ id: 'c', name: 'Bolinho', category: 'diferentona' });
  const ordered = orderByVariety([chicken('a'), chicken('b'), other]);
  assert.equal(ordered[1].id, 'c');
});
