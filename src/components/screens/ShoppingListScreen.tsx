import React, { useState, useMemo, useEffect } from 'react';
import { useChef } from '../../context/ChefContext';
import { useAuth } from '../../context/AuthContext';
import { supabaseStorage } from '../../services/supabaseStorage';
import { ShoppingItemState } from '../../services/storage';
import {
  ShoppingBag,
  CheckCircle2,
  Copy,
  Plus,
  Trash2,
  CalendarDays,
  Sparkles,
  ArrowRight,
  AlertCircle,
  Tag,
  Check,
  RotateCcw,
} from 'lucide-react';
import {
  normalizeIngredientName,
  isBasicStaple,
  isItemInUserInput,
  consolidateQuantities,
} from '../../utils/shoppingConsolidator';

export const ShoppingListScreen: React.FC = () => {
  const { user } = useAuth();
  const userId = user?.id || null;

  const {
    weeklyPlan,
    currentSearchQuery,
    ingredientsInput,
    manualShoppingItems,
    addManualShoppingItem,
    removeManualShoppingItem,
    checkedShoppingKeys,
    toggleShoppingCheck,
    clearedShoppingKeys,
    clearPurchasedShoppingItems,
    showToast,
    setActiveTab,
  } = useChef();

  const [isAddingManual, setIsAddingManual] = useState(false);
  const [manualName, setManualName] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // 1. Gather all recipes currently present in the weekly plan
  const plannedRecipes = useMemo(() => {
    return Object.values(weeklyPlan).flatMap((arr) => arr || []);
  }, [weeklyPlan]);

  const userInput = currentSearchQuery || ingredientsInput || '';

  // 2. Consolidate ingredients into: "Você precisa comprar", "Você já tem", and "Básicos"
  const { toBuyItems, ownedItems, basicItems } = useMemo(() => {
    interface AggregatedItem {
      key: string;
      displayName: string;
      quantities: string[];
      recipesUsedIn: string[];
    }

    const toBuyMap = new Map<string, AggregatedItem>();
    const ownedMap = new Map<string, AggregatedItem>();
    const basicMap = new Map<string, AggregatedItem>();

    plannedRecipes.forEach((recipe) => {
      const recipeTitle = recipe.title || recipe.name;

      // Process Available Ingredients
      (recipe.available_ingredients || []).forEach((ing) => {
        if (!ing.name) return;
        const { key, displayName } = normalizeIngredientName(ing.name);

        // If user explicitly listed it or recipe classified it as available
        if (!ownedMap.has(key)) {
          ownedMap.set(key, { key, displayName, quantities: [], recipesUsedIn: [] });
        }
        const item = ownedMap.get(key)!;
        if (ing.quantity) item.quantities.push(ing.quantity);
        if (!item.recipesUsedIn.includes(recipeTitle)) item.recipesUsedIn.push(recipeTitle);
      });

      // Process Additional Ingredients
      (recipe.additional_ingredients || []).forEach((ing) => {
        if (!ing.name) return;
        const { key, displayName } = normalizeIngredientName(ing.name);

        // Check if user originally provided this item
        const userHasIt = isItemInUserInput(ing.name, userInput);

        if (userHasIt) {
          if (!ownedMap.has(key)) {
            ownedMap.set(key, { key, displayName, quantities: [], recipesUsedIn: [] });
          }
          const item = ownedMap.get(key)!;
          if (ing.quantity) item.quantities.push(ing.quantity);
          if (!item.recipesUsedIn.includes(recipeTitle)) item.recipesUsedIn.push(recipeTitle);
        } else if (isBasicStaple(ing.name)) {
          // Basic pantry item
          if (!basicMap.has(key)) {
            basicMap.set(key, { key, displayName, quantities: [], recipesUsedIn: [] });
          }
          const item = basicMap.get(key)!;
          if (ing.quantity) item.quantities.push(ing.quantity);
          if (!item.recipesUsedIn.includes(recipeTitle)) item.recipesUsedIn.push(recipeTitle);
        } else {
          // Standard item to buy
          if (!toBuyMap.has(key)) {
            toBuyMap.set(key, { key, displayName, quantities: [], recipesUsedIn: [] });
          }
          const item = toBuyMap.get(key)!;
          if (ing.quantity) item.quantities.push(ing.quantity);
          if (!item.recipesUsedIn.includes(recipeTitle)) item.recipesUsedIn.push(recipeTitle);
        }
      });

      // Process Basic Pantry Ingredients
      (recipe.basic_pantry_ingredients || []).forEach((ing) => {
        if (!ing.name) return;
        const { key, displayName } = normalizeIngredientName(ing.name);
        const userHasIt = isItemInUserInput(ing.name, userInput);

        if (userHasIt) {
          if (!ownedMap.has(key)) {
            ownedMap.set(key, { key, displayName, quantities: [], recipesUsedIn: [] });
          }
          const item = ownedMap.get(key)!;
          if (ing.quantity) item.quantities.push(ing.quantity);
          if (!item.recipesUsedIn.includes(recipeTitle)) item.recipesUsedIn.push(recipeTitle);
        } else {
          if (!basicMap.has(key)) {
            basicMap.set(key, { key, displayName, quantities: [], recipesUsedIn: [] });
          }
          const item = basicMap.get(key)!;
          if (ing.quantity) item.quantities.push(ing.quantity);
          if (!item.recipesUsedIn.includes(recipeTitle)) item.recipesUsedIn.push(recipeTitle);
        }
      });
    });

    // Format and filter out cleared items
    const toBuyList = Array.from(toBuyMap.values())
      .filter((item) => !clearedShoppingKeys.has(item.key))
      .map((item) => ({
        id: item.key,
        name: item.displayName,
        amount: consolidateQuantities(item.quantities),
        recipesCount: item.recipesUsedIn.length,
        recipesUsedIn: item.recipesUsedIn,
        checked: checkedShoppingKeys.has(item.key),
      }));

    const ownedList = Array.from(ownedMap.values()).map((item) => ({
      id: item.key,
      name: item.displayName,
      amount: consolidateQuantities(item.quantities),
      recipesCount: item.recipesUsedIn.length,
      recipesUsedIn: item.recipesUsedIn,
      checked: true,
    }));

    const basicList = Array.from(basicMap.values())
      .filter((item) => !clearedShoppingKeys.has(item.key))
      .map((item) => ({
        id: item.key,
        name: item.displayName,
        amount: consolidateQuantities(item.quantities),
        recipesCount: item.recipesUsedIn.length,
        recipesUsedIn: item.recipesUsedIn,
        checked: checkedShoppingKeys.has(item.key),
        isBasic: true,
      }));

    return {
      toBuyItems: toBuyList,
      ownedItems: ownedList,
      basicItems: basicList,
    };
  }, [plannedRecipes, userInput, checkedShoppingKeys, clearedShoppingKeys]);

  // Sync combined shopping items (recipe-derived with source: 'recipe' and manual with source: 'manual')
  useEffect(() => {
    if (!userId) return;
    const recipeRows: ShoppingItemState[] = toBuyItems.map((item) => ({
      id: `recipe_${item.id}`,
      name: item.name,
      quantity: item.amount,
      amount: item.amount,
      source: 'recipe',
      checked: Boolean(item.checked),
    }));

    if (recipeRows.length > 0 || manualShoppingItems.length > 0) {
      supabaseStorage.saveShoppingItems(userId, [...recipeRows, ...manualShoppingItems]).catch((err) => {
        console.warn('Supabase saveShoppingItems error:', err);
      });
    }
  }, [userId, toBuyItems, manualShoppingItems]);

  // Combine manual items with toBuy items
  const activeManualItems = useMemo(() => {
    return manualShoppingItems.filter((m) => !clearedShoppingKeys.has(m.id));
  }, [manualShoppingItems, clearedShoppingKeys]);

  // Total items to buy (toBuy + basics + manual)
  const totalItemsToBuyCount =
    toBuyItems.length + basicItems.length + activeManualItems.length;

  const totalUnboughtCount =
    toBuyItems.filter((i) => !i.checked).length +
    basicItems.filter((i) => !i.checked).length +
    activeManualItems.filter((i) => !checkedShoppingKeys.has(i.id) && !i.checked).length;

  const totalCheckedCount =
    toBuyItems.filter((i) => i.checked).length +
    basicItems.filter((i) => i.checked).length +
    activeManualItems.filter((i) => checkedShoppingKeys.has(i.id) || i.checked).length;

  // Add Manual Item Form submission
  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim()) return;
    addManualShoppingItem(manualName.trim(), manualAmount.trim());
    setManualName('');
    setManualAmount('');
    setIsAddingManual(false);
  };

  // Copy list for WhatsApp / Clipboard
  const handleCopyList = () => {
    const lines: string[] = ['*Lista de Compras - Ideias do Chef* 🛒\n'];

    if (toBuyItems.length > 0 || activeManualItems.length > 0) {
      lines.push('\n*🛒 VOCÊ PRECISA COMPRAR:*');
      toBuyItems.forEach((item) => {
        const mark = item.checked ? '☑️ (já comprei)' : '⬜';
        lines.push(`${mark} ${item.name} — ${item.amount}`);
      });

      activeManualItems.forEach((item) => {
        const isChecked = checkedShoppingKeys.has(item.id) || item.checked;
        const mark = isChecked ? '☑️ (já comprei)' : '⬜';
        const displayAmount = item.amount || item.quantity || '1 un';
        lines.push(`${mark} ${item.name} — ${displayAmount} [Item avulso]`);
      });
    }

    if (basicItems.length > 0) {
      lines.push('\n*🧂 BÁSICOS DA DESPENSA:*');
      basicItems.forEach((item) => {
        const mark = item.checked ? '☑️ (já comprei)' : '⬜';
        lines.push(`${mark} ${item.name} — ${item.amount}`);
      });
    }

    if (ownedItems.length > 0) {
      lines.push('\n*🏠 VOCÊ JÁ TEM EM CASA:*');
      ownedItems.forEach((item) => {
        lines.push(`✓ ${item.name} (${item.amount})`);
      });
    }

    navigator.clipboard.writeText(lines.join('\n'));
    showToast('Lista copiada para a área de transferência!', 'success');
  };

  return (
    <div className="py-6 sm:py-10 max-w-5xl mx-auto px-4 sm:px-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900 mb-1.5">
            <ShoppingBag className="w-3.5 h-3.5 text-amber-700" />
            <span>Baseada no seu Cardápio</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
            Lista de Compras
          </h1>
          {/* SECTION 11: RESUMO DINÂMICO */}
          {plannedRecipes.length > 0 ? (
            <p className="text-stone-600 text-sm sm:text-base mt-1 max-w-xl font-medium">
              {totalUnboughtCount === 0 && totalCheckedCount > 0 ? (
                <span className="text-emerald-700 font-semibold">
                  Tudo comprado! Todos os itens do cardápio foram adquiridos.
                </span>
              ) : (
                <>
                  Você precisa comprar{' '}
                  <strong className="text-stone-950 font-bold">
                    {totalUnboughtCount} {totalUnboughtCount === 1 ? 'item' : 'itens'}
                  </strong>
                  .
                </>
              )}
            </p>
          ) : (
            <p className="text-stone-600 text-sm sm:text-base mt-1 max-w-xl">
              Tudo o que você precisa comprar para as refeições da semana.
            </p>
          )}
        </div>

        {/* Global Action Buttons */}
        {plannedRecipes.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            {totalCheckedCount > 0 && (
              <button
                type="button"
                onClick={() => setShowClearConfirm(true)}
                className="px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-stone-700 hover:text-rose-600 hover:border-rose-300 text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                title="Remover da lista os itens marcados como comprados"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Limpar comprados ({totalCheckedCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyList}
              className="px-4 py-2.5 rounded-xl bg-white border border-stone-300 text-stone-700 hover:text-stone-950 hover:bg-stone-50 text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 shadow-xs cursor-pointer"
              title="Copiar lista para o WhatsApp ou anotações"
            >
              <Copy className="w-4 h-4 text-stone-500" />
              <span>Copiar lista</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAddingManual(!isAddingManual)}
              className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>+ Adicionar item</span>
            </button>
          </div>
        )}
      </div>

      {/* SECTION 10: ESTADO VAZIO */}
      {plannedRecipes.length === 0 ? (
        <div className="mt-12 py-16 px-6 bg-white rounded-3xl border border-stone-200 text-center max-w-md mx-auto shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mx-auto mb-4 border border-amber-200/80">
            <ShoppingBag className="w-8 h-8 stroke-[1.8]" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">
            Seu cardápio ainda está vazio.
          </h2>
          <p className="text-stone-600 text-sm mt-2 max-w-xs mx-auto leading-relaxed">
            Monte seu cardápio primeiro para gerar sua lista de compras.
          </p>

          <button
            type="button"
            onClick={() => setActiveTab('mealplan')}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-800 text-white hover:bg-amber-900 text-sm font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
          >
            <CalendarDays className="w-4 h-4 text-amber-300" />
            <span>Montar cardápio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <>
          {/* SECTION 7: FORMULÁRIO PARA ADICIONAR ITEM MANUALMENTE */}
          {isAddingManual && (
            <form
              onSubmit={handleAddManual}
              className="mt-6 p-4 sm:p-5 rounded-2xl bg-white border border-amber-300 shadow-sm animate-in fade-in"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-950">
                  Adicionar item avulso à lista
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddingManual(false)}
                  className="text-xs text-stone-400 hover:text-stone-700 cursor-pointer"
                >
                  Cancelar
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="Ex: Refrigerante, Guardanapo, Leite..."
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 bg-white"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={manualAmount}
                    onChange={(e) => setManualAmount(e.target.value)}
                    placeholder="Qtd (ex: 2 garrafas)"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 bg-white"
                  />

                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-amber-800 text-white rounded-xl text-sm font-semibold hover:bg-amber-900 transition-colors shrink-0 cursor-pointer"
                  >
                    Salvar
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TWO MAIN COLUMNS: "Você precisa comprar" & "Você já tem" */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* AREA 1: 🛒 VOCÊ PRECISA COMPRAR */}
            <div className="space-y-6">
              <section className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/90 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-amber-100/80 text-amber-900 flex items-center justify-center">
                      <ShoppingBag className="w-4 h-4 stroke-[2.2]" />
                    </div>
                    <div>
                      <h2 className="font-serif text-xl font-bold text-stone-900">
                        🛒 Você precisa comprar
                      </h2>
                      <span className="text-xs text-stone-500">
                        {toBuyItems.length + activeManualItems.length} ite
                        {toBuyItems.length + activeManualItems.length === 1 ? 'm' : 'ns'} das receitas e avulsos
                      </span>
                    </div>
                  </div>

                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-950">
                    {toBuyItems.length + activeManualItems.length} itens
                  </span>
                </div>

                <div className="space-y-2">
                  {toBuyItems.length === 0 && activeManualItems.length === 0 ? (
                    <div className="py-8 text-center text-xs text-emerald-800">
                      <Check className="w-6 h-6 mx-auto mb-1 text-emerald-600" />
                      <span>Nenhum item pendente para compra neste cardápio!</span>
                    </div>
                  ) : (
                    <>
                      {/* Regular Recipe Items */}
                      {toBuyItems.map((item) => (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                            item.checked
                              ? 'bg-stone-50/80 border-stone-200 opacity-60'
                              : 'bg-white border-stone-200/90 hover:border-amber-300'
                          }`}
                        >
                          <label className="flex items-center gap-3 flex-1 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={item.checked}
                              onChange={() => toggleShoppingCheck(item.id)}
                              className="w-4 h-4 rounded text-amber-800 focus:ring-amber-700 border-stone-300 cursor-pointer"
                            />
                            <div>
                              <span
                                className={`text-sm font-semibold text-stone-900 block ${
                                  item.checked ? 'line-through text-stone-400' : ''
                                }`}
                              >
                                {item.name} — {item.amount}
                              </span>
                              {item.recipesCount > 1 && (
                                <span className="text-[11px] text-amber-800 font-medium block mt-0.5">
                                  Usado em {item.recipesCount} receitas do cardápio
                                </span>
                              )}
                            </div>
                          </label>
                        </div>
                      ))}

                      {/* Manual Items (Visual identification required) */}
                      {activeManualItems.map((item) => {
                        const isChecked =
                          checkedShoppingKeys.has(item.id) || item.checked;

                        return (
                          <div
                            key={item.id}
                            className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                              isChecked
                                ? 'bg-stone-50/80 border-stone-200 opacity-60'
                                : 'bg-amber-50/40 border-amber-200/70 hover:border-amber-400'
                            }`}
                          >
                            <label className="flex items-center gap-3 flex-1 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleShoppingCheck(item.id)}
                                className="w-4 h-4 rounded text-amber-800 focus:ring-amber-700 border-stone-300 cursor-pointer"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`text-sm font-semibold text-stone-900 block ${
                                      isChecked ? 'line-through text-stone-400' : ''
                                    }`}
                                  >
                                    {item.name} — {item.amount || item.quantity || '1 un'}
                                  </span>
                                  {/* Visual tag identifying manual item */}
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-200/80 text-amber-950 flex items-center gap-1">
                                    <Tag className="w-2.5 h-2.5" />
                                    <span>Manual</span>
                                  </span>
                                </div>
                              </div>
                            </label>

                            <button
                              type="button"
                              onClick={() => removeManualShoppingItem(item.id)}
                              className="p-1 text-stone-300 hover:text-rose-600 rounded-lg transition-colors ml-2 cursor-pointer"
                              title="Excluir item manual"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              </section>

              {/* SECTION 4: 🧂 BÁSICOS DA DESPENSA (Mostrados separadamente) */}
              {basicItems.length > 0 && (
                <section className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/90 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                        <span>🧂 Básicos da Cozinha</span>
                      </h3>
                      <p className="text-xs text-stone-500 mt-0.5">
                        Temperos e itens básicos requisitados pelas receitas. Verifique se tem em casa.
                      </p>
                    </div>

                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                      {basicItems.length}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {basicItems.map((item) => (
                      <div
                        key={item.id}
                        className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                          item.checked
                            ? 'bg-stone-50 border-stone-200 opacity-60'
                            : 'bg-white border-stone-200/80 hover:border-stone-300'
                        }`}
                      >
                        <label className="flex items-center gap-3 flex-1 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => toggleShoppingCheck(item.id)}
                            className="w-4 h-4 rounded text-amber-800 focus:ring-amber-700 border-stone-300 cursor-pointer"
                          />
                          <div>
                            <span
                              className={`text-xs sm:text-sm font-medium text-stone-800 block ${
                                item.checked ? 'line-through text-stone-400' : ''
                              }`}
                            >
                              {item.name} — {item.amount}
                            </span>
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* AREA 2: 🏠 VOCÊ JÁ TEM */}
            <section className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/90 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100/80 text-emerald-900 flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4 stroke-[2.2]" />
                  </div>
                  <div>
                    <h2 className="font-serif text-xl font-bold text-stone-900">
                      🏠 Você já tem
                    </h2>
                    <span className="text-xs text-stone-500">
                      Ingredientes que você já possui em casa
                    </span>
                  </div>
                </div>

                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-950">
                  {ownedItems.length} itens
                </span>
              </div>

              <div className="space-y-2">
                {ownedItems.length === 0 ? (
                  <p className="text-stone-400 text-xs py-8 text-center">
                    Nenhum ingrediente em estoque informado.
                  </p>
                ) : (
                  ownedItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-2xl border border-emerald-100 bg-emerald-50/40"
                    >
                      <div className="flex items-center gap-3 flex-1 select-none">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <div>
                          <span className="text-sm font-semibold text-stone-900 block">
                            {item.name} — {item.amount}
                          </span>
                          <span className="text-[11px] text-emerald-800 block mt-0.5">
                            Aproveitado em {item.recipesCount} {item.recipesCount === 1 ? 'receita' : 'receitas'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Quick link to Cardápio */}
          <div className="mt-10 p-5 rounded-2xl bg-[#fdfbf7] border border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-stone-700">
              <CalendarDays className="w-4 h-4 text-amber-800 shrink-0" />
              <span>
                Esta lista de compras é calculada com base nas receitas do seu{' '}
                <strong className="text-stone-900">Cardápio Semanal</strong>.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('mealplan')}
              className="text-amber-900 hover:text-amber-950 font-semibold underline underline-offset-4 cursor-pointer"
            >
              Ver ou reorganizar cardápio
            </button>
          </div>
        </>
      )}

      {/* SECTION 6: MODAL DE CONFIRMAÇÃO PARA "LIMPAR COMPRADOS" */}
      {showClearConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
        >
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl border border-stone-200">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 stroke-[2]" />
            </div>

            <h3 className="font-serif text-lg font-bold text-stone-900">
              Remover os itens comprados da lista?
            </h3>
            <p className="text-xs text-stone-600 mt-2 leading-relaxed">
              Somente os itens que você marcou com a caixinha de seleção serão retirados da lista de compras. Suas receitas no cardápio continuam intactas.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={() => {
                  clearPurchasedShoppingItems();
                  setShowClearConfirm(false);
                }}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer shadow-sm"
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
