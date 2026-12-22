import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DAYS, EMPTY_MEAL_PLAN } from '../data/catalog';
import * as account from '../services/accountStorage';
import {
  loadFromDevice,
  loadPreLoginData,
  markPreLoginDataResolved,
  saveToDevice,
} from '../services/deviceStorage';
import { savedRecipeIds, type UserData } from '../services/userData';
import type { DayOfWeek, MealPlan, Recipe } from '../types';
import { buildShoppingList } from '../utils/shoppingList';
import { createId, stripAccents } from '../utils/text';
import { orderByVariety } from '../utils/weekVariety';

interface Feedback {
  showToast: (text: string) => void;
  showError: (text: string) => void;
}

const SAVE_ERROR = 'Não conseguimos salvar na sua conta. Confira sua conexão e refaça a última mudança.';
const LOAD_ERROR = 'Não conseguimos abrir sua conta agora. Mostrando o que está salvo neste aparelho.';

function plannedRecipes({ mealPlan, recipes }: UserData): Recipe[] {
  return DAYS.map(({ id }) => recipes[mealPlan[id] ?? '']).filter(Boolean);
}

function changedDays(before: MealPlan, after: MealPlan): Partial<MealPlan> {
  const changed = DAYS.filter(({ id }) => before[id] !== after[id]);
  return Object.fromEntries(changed.map(({ id }) => [id, after[id]]));
}

/** Favoritos, cardápio e lista de compras: muda na tela na hora e grava no aparelho e na conta. */
export function useUserData(userId: string, { showToast, showError }: Feedback) {
  const [data, setData] = useState(() => loadFromDevice(userId));
  const latest = useRef(data);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  const update = useCallback(
    (changes: Partial<UserData>) => {
      latest.current = { ...latest.current, ...changes };
      setData(latest.current);
      saveToDevice(userId, latest.current);
    },
    [userId],
  );

  /** Uma gravação por vez, na ordem em que a pessoa mexeu. Devolve se deu certo. */
  const enqueue = useCallback(
    (task: () => Promise<unknown>, errorText = SAVE_ERROR): Promise<boolean> => {
      const result = queue.current.then(task).then(
        () => true,
        (error) => {
          console.error(error);
          showError(errorText);
          return false;
        },
      );
      queue.current = result;
      return result;
    },
    [showError],
  );

  useEffect(() => {
    let isActive = true;

    async function refresh() {
      const before = latest.current;
      const loaded = await account.loadAccount(userId);
      if (!isActive) return;
      if (latest.current !== before) {
        // A pessoa mexeu durante a leitura: lê de novo depois que essas mudanças forem gravadas.
        enqueue(refresh, LOAD_ERROR);
        return;
      }
      update({ ...loaded, recipes: { ...before.recipes, ...loaded.recipes } });
    }

    enqueue(refresh, LOAD_ERROR);
    return () => {
      isActive = false;
    };
  }, [userId, enqueue, update]);

  /* Receitas e favoritos */

  /** Só entram na conta as receitas que a pessoa escolheu, não todas as que o Chef sugeriu. */
  function withRecipe(recipe: Recipe) {
    return { ...latest.current.recipes, [recipe.id]: recipe };
  }

  function toggleFavorite(recipe: Recipe) {
    const { favorites } = latest.current;
    if (favorites.includes(recipe.id)) {
      update({ favorites: favorites.filter((id) => id !== recipe.id) });
      enqueue(() => account.removeFavorite(userId, recipe.id));
      showToast('Receita tirada dos favoritos.');
    } else {
      update({ favorites: [...favorites, recipe.id], recipes: withRecipe(recipe) });
      enqueue(() => account.addFavorite(userId, recipe));
      showToast('Receita guardada nos favoritos.');
    }
  }

  /* Cardápio */

  /** Ao mudar o cardápio, esquece as marcações de ingredientes que saíram da lista. */
  function changePlan(mealPlan: MealPlan) {
    const before = latest.current;
    const list = buildShoppingList(plannedRecipes({ ...before, mealPlan }));
    const keysInList = new Set([...list.toBuy, ...list.pantry].map((item) => item.key));
    const forgotten = before.checkedKeys.filter((key) => !keysInList.has(key));

    update({
      mealPlan,
      checkedKeys: before.checkedKeys.filter((key) => keysInList.has(key)),
      clearedKeys: before.clearedKeys.filter((key) => keysInList.has(key)),
    });
    enqueue(async () => {
      await account.saveMealPlanDays(userId, changedDays(before.mealPlan, mealPlan));
      await account.uncheckIngredients(userId, forgotten);
    });
  }

  function assignToDay(day: DayOfWeek, recipe: Recipe) {
    update({ recipes: withRecipe(recipe) });
    enqueue(() => account.saveRecipes(userId, [recipe]));
    changePlan({ ...latest.current.mealPlan, [day]: recipe.id });
    showToast(`Receita no cardápio de ${DAYS.find(({ id }) => id === day)?.label.toLowerCase()}.`);
  }

  function addToFirstFreeDay(recipe: Recipe) {
    const free = DAYS.find(({ id }) => !latest.current.mealPlan[id]);
    if (free) assignToDay(free.id, recipe);
    else showError('A semana já está completa. Tire uma receita do cardápio para pôr outra.');
  }

  function removeFromDay(day: DayOfWeek) {
    changePlan({ ...latest.current.mealPlan, [day]: null });
    showToast('Receita tirada do cardápio.');
  }

  /** Se o dia de destino já tiver receita, as duas trocam de lugar. */
  function moveBetweenDays(from: DayOfWeek, to: DayOfWeek) {
    const { mealPlan } = latest.current;
    if (from === to) return;
    changePlan({ ...mealPlan, [from]: mealPlan[to], [to]: mealPlan[from] });
  }

  function varyWeek() {
    const ordered = orderByVariety(plannedRecipes(latest.current));
    const days = DAYS.map(({ id }, index) => [id, ordered[index]?.id ?? null]);
    changePlan(Object.fromEntries(days));
    showToast('Semana reorganizada para variar os pratos.');
  }

  function clearMealPlan() {
    changePlan(EMPTY_MEAL_PLAN);
    showToast('Cardápio esvaziado.');
  }

  /* Lista de compras */

  function toggleIngredient(key: string) {
    const { checkedKeys } = latest.current;
    if (checkedKeys.includes(key)) {
      update({ checkedKeys: checkedKeys.filter((other) => other !== key) });
      enqueue(() => account.uncheckIngredients(userId, [key]));
    } else {
      update({ checkedKeys: [...checkedKeys, key] });
      enqueue(() => account.checkIngredient(userId, key));
    }
  }

  function toggleManualItem(id: string) {
    const manualItems = latest.current.manualItems.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item,
    );
    update({ manualItems });
    enqueue(() =>
      account.saveManualItems(
        userId,
        manualItems.filter((item) => item.id === id),
      ),
    );
  }

  function addManualItem(name: string, quantity: string) {
    const item = { id: createId('manual'), name, quantity, checked: false };
    update({ manualItems: [...latest.current.manualItems, item] });
    enqueue(() => account.saveManualItems(userId, [item]));
  }

  function removeManualItem(id: string) {
    update({ manualItems: latest.current.manualItems.filter((item) => item.id !== id) });
    enqueue(() => account.deleteManualItems(userId, [id]));
  }

  function clearPurchased() {
    const { manualItems, checkedKeys } = latest.current;
    const purchased = manualItems.filter((item) => item.checked).map((item) => item.id);
    update({ manualItems: manualItems.filter((item) => !item.checked), clearedKeys: checkedKeys });
    enqueue(() => account.deleteManualItems(userId, purchased));
    showToast('Itens comprados tirados da lista.');
  }

  /* Dados de antes do login */

  const [preLoginData, setPreLoginData] = useState(() => loadPreLoginData(userId));

  function dismissPreLoginData() {
    markPreLoginDataResolved(userId, 'dismissed');
    setPreLoginData(null);
  }

  /** Só acrescenta: nada do que já está na conta é trocado. */
  async function importPreLoginData() {
    if (!preLoginData) return;
    const current = latest.current;

    const mealPlan = { ...current.mealPlan };
    for (const { id } of DAYS) mealPlan[id] ??= preLoginData.mealPlan[id];

    const names = new Set(current.manualItems.map((item) => stripAccents(item.name)));
    const newItems = preLoginData.manualItems.filter((item) => !names.has(stripAccents(item.name)));
    const newFavorites = preLoginData.favorites.filter((id) => !current.favorites.includes(id));
    const recipes = savedRecipeIds(preLoginData).map((id) => preLoginData.recipes[id]);

    update({
      recipes: { ...preLoginData.recipes, ...current.recipes },
      favorites: [...current.favorites, ...newFavorites],
      mealPlan,
      manualItems: [...current.manualItems, ...newItems],
    });
    const isSaved = await enqueue(async () => {
      await account.saveRecipes(userId, recipes);
      for (const id of newFavorites) await account.addFavorite(userId, preLoginData.recipes[id]);
      await account.saveMealPlanDays(userId, changedDays(current.mealPlan, mealPlan));
      await account.saveManualItems(userId, newItems);
    });

    if (!isSaved) return;
    markPreLoginDataResolved(userId, 'migrated');
    setPreLoginData(null);
    showToast('Suas receitas agora estão na sua conta.');
  }

  /* Valores calculados */

  const shoppingList = useMemo(() => {
    const list = buildShoppingList(plannedRecipes(data));
    const isVisible = ({ key }: { key: string }) => !data.clearedKeys.includes(key);
    return { ...list, toBuy: list.toBuy.filter(isVisible), pantry: list.pantry.filter(isVisible) };
  }, [data]);

  const weeklyPlan = Object.fromEntries(
    DAYS.map(({ id }) => [id, data.recipes[data.mealPlan[id] ?? ''] ?? null]),
  ) as Record<DayOfWeek, Recipe | null>;

  return {
    favoriteRecipes: data.favorites.map((id) => data.recipes[id]).filter(Boolean),
    isFavorite: (id: string) => data.favorites.includes(id),
    toggleFavorite,

    weeklyPlan,
    plannedCount: plannedRecipes(data).length,
    isPlanned: (id: string) => Object.values(data.mealPlan).includes(id),
    assignToDay,
    addToFirstFreeDay,
    removeFromDay,
    moveBetweenDays,
    varyWeek,
    clearMealPlan,

    shoppingList,
    manualItems: data.manualItems,
    isChecked: (key: string) => data.checkedKeys.includes(key),
    toggleIngredient,
    toggleManualItem,
    addManualItem,
    removeManualItem,
    clearPurchased,

    hasPreLoginData: preLoginData !== null,
    importPreLoginData,
    dismissPreLoginData,
  };
}
