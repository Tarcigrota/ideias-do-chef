import React, { useState, useMemo } from 'react';
import { useChef } from '../../context/ChefContext';
import { DayOfWeek, Recipe } from '../../types';
import { DAYS_OF_WEEK } from '../../data/mockRecipes';
import {
  CalendarDays,
  Sparkles,
  Save,
  Clock,
  Trash2,
  ArrowRightLeft,
  ShoppingBag,
  GripVertical,
  Plus,
  CheckCircle2,
  ShoppingCart,
  ArrowRight,
  RotateCcw,
  ChefHat,
  Info,
} from 'lucide-react';

export const MealPlanScreen: React.FC = () => {
  const {
    weeklyPlan,
    removeRecipeFromDay,
    moveRecipeBetweenDays,
    organizeMealPlan,
    clearMealPlan,
    saveMealPlan,
    openRecipe,
    recipes,
    assignRecipeToDay,
    setActiveTab,
    hasGenerated,
    favoriteIds,
  } = useChef();

  // State for drag and drop
  const [draggedData, setDraggedData] = useState<{
    recipeId: string;
    sourceDay: DayOfWeek;
    recipeTitle: string;
  } | null>(null);

  const [dragOverDay, setDragOverDay] = useState<DayOfWeek | null>(null);
  const [addRecipeDay, setAddRecipeDay] = useState<DayOfWeek | null>(null);

  // List of all planned recipes currently in the weekly menu
  const plannedRecipes = useMemo(() => {
    return Object.values(weeklyPlan).flatMap((arr) => arr || []);
  }, [weeklyPlan]);

  const filledDaysCount = useMemo(() => {
    return Object.values(weeklyPlan).filter(
      (dayRecipes) => dayRecipes && dayRecipes.length > 0
    ).length;
  }, [weeklyPlan]);

  // Section 12: Consolidated ingredients summary strictly from current meal plan recipes
  const consolidatedIngredients = useMemo(() => {
    const ownedMap = new Map<string, { name: string; quantity: string; count: number }>();
    const toBuyMap = new Map<string, { name: string; quantity: string; count: number }>();

    plannedRecipes.forEach((recipe) => {
      // Ingredients user already owns
      const available = recipe.available_ingredients || [];
      available.forEach((ing) => {
        const key = ing.name.trim().toLowerCase();
        if (ownedMap.has(key)) {
          const existing = ownedMap.get(key)!;
          existing.count += 1;
        } else {
          ownedMap.set(key, {
            name: ing.name.trim(),
            quantity: ing.quantity || 'a gosto',
            count: 1,
          });
        }
      });

      // Ingredients to buy
      const missing = recipe.additional_ingredients || [];
      missing.forEach((ing) => {
        const key = ing.name.trim().toLowerCase();
        if (toBuyMap.has(key)) {
          const existing = toBuyMap.get(key)!;
          existing.count += 1;
        } else {
          toBuyMap.set(key, {
            name: ing.name.trim(),
            quantity: ing.quantity || '1 un',
            count: 1,
          });
        }
      });
    });

    return {
      owned: Array.from(ownedMap.values()),
      toBuy: Array.from(toBuyMap.values()),
    };
  }, [plannedRecipes]);

  // Drag handlers for desktop and pointer devices
  const handleDragStart = (
    e: React.DragEvent,
    recipeId: string,
    sourceDay: DayOfWeek,
    recipeTitle: string
  ) => {
    setDraggedData({ recipeId, sourceDay, recipeTitle });
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ recipeId, sourceDay, recipeTitle })
    );
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, dayId: DayOfWeek) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverDay !== dayId) {
      setDragOverDay(dayId);
    }
  };

  const handleDragLeave = (dayId: DayOfWeek) => {
    if (dragOverDay === dayId) {
      setDragOverDay(null);
    }
  };

  const handleDragEnd = () => {
    setDraggedData(null);
    setDragOverDay(null);
  };

  const handleDrop = (e: React.DragEvent, targetDay: DayOfWeek) => {
    e.preventDefault();
    setDragOverDay(null);

    let sourceDay: DayOfWeek | null = null;
    let recipeId: string | null = null;

    try {
      const rawData = e.dataTransfer.getData('application/json');
      if (rawData) {
        const parsed = JSON.parse(rawData);
        sourceDay = parsed.sourceDay;
        recipeId = parsed.recipeId;
      }
    } catch {}

    if (!sourceDay && draggedData) {
      sourceDay = draggedData.sourceDay;
      recipeId = draggedData.recipeId;
    }

    if (sourceDay && recipeId) {
      // Swapping or moving happens immediately without any modal
      moveRecipeBetweenDays(sourceDay, targetDay, recipeId);
    }

    setDraggedData(null);
  };

  return (
    <div className="py-6 sm:py-10 max-w-6xl mx-auto px-4 sm:px-6">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900 mb-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-amber-700" />
            <span>Planejador Semanal</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
            Cardápio Semanal
          </h1>
          <p className="text-stone-600 text-sm sm:text-base mt-1 max-w-xl">
            Uma receita por dia. Arraste e solte para organizar sua semana com total flexibilidade.
          </p>
        </div>

        {/* Action Buttons: "Montar meu cardápio", "Limpar cardápio", "Salvar cardápio" */}
        <div className="flex flex-wrap items-center gap-2.5">
          {filledDaysCount > 0 && (
            <button
              type="button"
              onClick={clearMealPlan}
              className="px-3.5 py-2.5 rounded-xl bg-white border border-stone-300 text-stone-600 hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50 text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
              title="Limpar todos os dias do cardápio"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar cardápio</span>
            </button>
          )}

          <button
            type="button"
            onClick={organizeMealPlan}
            className="px-4 py-2.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 shadow-sm cursor-pointer active:scale-95"
            title="A IA reorganiza as receitas atuais buscando equilíbrio e variedade nos dias"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Montar meu cardápio</span>
          </button>

          <button
            type="button"
            onClick={saveMealPlan}
            className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm cursor-pointer"
            title="Salvar alterações do cardápio"
          >
            <Save className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Salvar</span>
          </button>
        </div>
      </div>

      {/* SECTION 8: EMPTY STATE */}
      {filledDaysCount === 0 ? (
        <div className="mt-12 py-16 px-6 bg-white rounded-3xl border border-stone-200 text-center max-w-xl mx-auto shadow-xs">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mx-auto mb-4 border border-amber-200/70">
            <CalendarDays className="w-8 h-8 stroke-[1.8]" />
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Seu cardápio ainda está vazio.
          </h2>
          <p className="text-stone-600 text-sm sm:text-base mt-2 max-w-md mx-auto">
            Escolha algumas receitas e monte sua semana.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab(hasGenerated ? 'results' : 'home')}
              className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Explorar receitas</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {favoriteIds.size > 0 && (
              <button
                type="button"
                onClick={() => setActiveTab('favorites')}
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-sm transition-colors cursor-pointer"
              >
                Ver minhas receitas favoritas ({favoriteIds.size})
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Helper Banner & Shopping shortcut */}
          <div className="mt-6 p-4 rounded-2xl bg-[#fdfbf7] border border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-stone-700">
              <span className="w-2 h-2 rounded-full bg-amber-600 shrink-0" />
              <span>
                <strong className="text-amber-950 font-semibold">
                  {filledDaysCount} de 7 dias
                </strong>{' '}
                preenchidos.
              </span>
              <span className="hidden sm:inline text-stone-500">
                Arraste uma receita até outro dia para mover ou trocar as posições.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('shopping')}
              className="inline-flex items-center gap-1.5 text-amber-900 hover:text-amber-950 font-semibold hover:underline"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Ver lista de compras</span>
            </button>
          </div>

          {/* SECTION 1: WEEKLY GRID (7 DIAS) */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3.5">
            {DAYS_OF_WEEK.map((day) => {
              const dayRecipes = weeklyPlan[day.id] || [];
              const hasRecipe = dayRecipes.length > 0;
              const recipe = dayRecipes[0];
              const isOver = dragOverDay === day.id;

              return (
                <div
                  key={day.id}
                  onDragOver={(e) => handleDragOver(e, day.id)}
                  onDragLeave={() => handleDragLeave(day.id)}
                  onDrop={(e) => handleDrop(e, day.id)}
                  className={`rounded-2xl border transition-all flex flex-col min-h-[310px] ${
                    isOver
                      ? 'bg-amber-100/60 border-amber-600 border-dashed ring-2 ring-amber-600/40 shadow-md'
                      : hasRecipe
                      ? 'bg-white border-stone-200/90 shadow-xs hover:border-amber-300'
                      : 'bg-[#faf7f2]/50 border-dashed border-stone-300 hover:border-stone-400'
                  }`}
                >
                  {/* Day Header */}
                  <div className="p-3 pb-2.5 border-b border-stone-100 bg-[#faf7f2]/80 rounded-t-2xl flex items-center justify-between">
                    <div>
                      <h3 className="font-serif font-bold text-stone-900 text-sm sm:text-base leading-tight">
                        {day.shortLabel}
                      </h3>
                      <span className="text-[11px] text-stone-500 font-medium">
                        {day.label}
                      </span>
                    </div>

                    {!hasRecipe ? (
                      <button
                        type="button"
                        onClick={() => setAddRecipeDay(day.id)}
                        className="w-6 h-6 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center transition-colors"
                        title={`Adicionar receita para ${day.label}`}
                        aria-label={`Adicionar receita para ${day.label}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <span className="text-xs select-none">
                        {recipe.categoryEmoji || '🍽️'}
                      </span>
                    )}
                  </div>

                  {/* Day Content: Empty Slot or Single Recipe Card */}
                  <div className="p-2.5 flex-1 flex flex-col justify-between">
                    {/* Visual drag over cue */}
                    {isOver && (
                      <div className="mb-2 p-2 rounded-xl bg-amber-200/70 border border-amber-300 text-center text-xs font-semibold text-amber-950 animate-pulse">
                        {hasRecipe
                          ? `Trocar com "${recipe.title.slice(0, 18)}..."`
                          : `Soltar em ${day.label}`}
                      </div>
                    )}

                    {!hasRecipe ? (
                      /* Empty Slot Area */
                      <div className="flex-1 flex flex-col items-center justify-center p-4 text-center rounded-xl border border-dashed border-stone-200/80 text-stone-400 text-xs">
                        <span className="font-medium text-stone-500">Dia livre</span>
                        <span className="text-[11px] text-stone-400 mt-0.5">
                          Arraste uma receita aqui
                        </span>
                        <button
                          type="button"
                          onClick={() => setAddRecipeDay(day.id)}
                          className="mt-3 text-amber-800 font-semibold hover:underline text-xs flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Adicionar</span>
                        </button>
                      </div>
                    ) : (
                      /* Occupied Slot - Draggable Recipe Card */
                      <div
                        draggable
                        onDragStart={(e) =>
                          handleDragStart(e, recipe.id, day.id, recipe.title)
                        }
                        onDragEnd={handleDragEnd}
                        className="group/card bg-white rounded-xl border border-stone-200 p-3 shadow-xs hover:shadow-md hover:border-amber-400 transition-all cursor-grab active:cursor-grabbing flex flex-col justify-between flex-1 relative"
                      >
                        <div>
                          {/* Category badge */}
                          <div className="flex items-center justify-between gap-1 text-[11px] text-stone-500 mb-1.5">
                            <span className="font-medium text-amber-900 truncate">
                              {recipe.categoryName}
                            </span>
                            <span className="text-stone-400 text-[10px] capitalize">
                              {recipe.difficulty}
                            </span>
                          </div>

                          {/* Recipe Title & Click to details */}
                          <div
                            onClick={() => openRecipe(recipe)}
                            className="cursor-pointer"
                          >
                            <h4 className="text-xs sm:text-sm font-bold text-stone-900 line-clamp-2 hover:text-amber-900 transition-colors leading-snug">
                              {recipe.title}
                            </h4>
                            <div className="flex items-center gap-2 text-[11px] text-stone-500 mt-2">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3 text-stone-400" />
                                {recipe.timeMinutes || recipe.preparation_time_minutes || 30}m
                              </span>
                              <span>·</span>
                              <span className="text-emerald-700 font-medium">
                                {recipe.available_ingredients?.length ||
                                  recipe.ownedIngredients?.length ||
                                  0}{' '}
                                itens que tem
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Card Footer: Drag Indicator + Explicit "Remover" Action */}
                        <div className="mt-3 pt-2 border-t border-stone-100 flex items-center justify-between text-xs">
                          <span
                            className="flex items-center gap-1 text-[11px] text-stone-400 select-none cursor-grab"
                            title="Segure e arraste para outro dia"
                          >
                            <GripVertical className="w-3.5 h-3.5 text-stone-400" />
                            <span>Arraste</span>
                          </span>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeRecipeFromDay(day.id, recipe.id);
                            }}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-stone-400 hover:text-rose-600 transition-colors py-0.5 px-1.5 rounded-md hover:bg-rose-50 cursor-pointer"
                            title="Remover receita deste dia do cardápio"
                            aria-label={`Remover ${recipe.title} do dia ${day.label}`}
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remover</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* SECTION 12: RESUMO DOS INGREDIENTES */}
          <div className="mt-12 pt-8 border-t border-stone-200">
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900 mb-1">
                <ChefHat className="w-3.5 h-3.5 text-amber-700" />
                <span>Planejamento de Despensa e Feira</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
                Resumo dos Ingredientes do Cardápio
              </h2>
              <p className="text-stone-600 text-sm mt-1">
                Calculado exclusivamente a partir das receitas atualmente no seu cardápio semanal.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Column 1: Ingredientes que você já tem */}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100 mb-4">
                    <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm sm:text-base">
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span>Ingredientes que você já tem</span>
                    </div>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold">
                      {consolidatedIngredients.owned.length} itens
                    </span>
                  </div>

                  {consolidatedIngredients.owned.length === 0 ? (
                    <p className="text-xs text-stone-400 py-4 text-center">
                      Nenhum ingrediente em estoque registrado para estas receitas.
                    </p>
                  ) : (
                    <ul className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                      {consolidatedIngredients.owned.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-center justify-between text-xs sm:text-sm py-1.5 px-2.5 rounded-lg bg-emerald-50/50 border border-emerald-100/60"
                        >
                          <span className="text-stone-800 font-medium capitalize">
                            {item.name}
                          </span>
                          <span className="text-stone-500 text-xs">
                            {item.quantity}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 text-[11px] text-stone-500 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-stone-400" />
                  <span>Aproveite o que já está na sua despensa e geladeira.</span>
                </div>
              </div>

              {/* Column 2: Ingredientes que faltam comprar */}
              <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-100 mb-4">
                    <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm sm:text-base">
                      <ShoppingCart className="w-5 h-5 text-amber-700" />
                      <span>Ingredientes que faltam comprar</span>
                    </div>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 font-bold">
                      {consolidatedIngredients.toBuy.length} itens
                    </span>
                  </div>

                  {consolidatedIngredients.toBuy.length === 0 ? (
                    <div className="py-6 text-center text-xs text-emerald-700 font-medium">
                      ✓ Tudo certo! Você já possui todos os ingredientes para as receitas da semana.
                    </div>
                  ) : (
                    <ul className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                      {consolidatedIngredients.toBuy.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-center justify-between text-xs sm:text-sm py-1.5 px-2.5 rounded-lg bg-amber-50/50 border border-amber-100/60"
                        >
                          <span className="text-stone-800 font-medium capitalize">
                            {item.name}
                          </span>
                          <span className="text-amber-900 font-semibold text-xs">
                            {item.quantity}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                  <span className="text-[11px] text-stone-500">
                    Sincronizado automaticamente.
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('shopping')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 hover:text-amber-950 hover:underline cursor-pointer"
                  >
                    <span>Ir para Lista de Compras</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Add Recipe to Day Modal (When user clicks "+" on a day) */}
      {addRecipeDay && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in"
        >
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-stone-200 max-h-[80vh] flex flex-col">
            <h3 className="font-serif text-lg font-bold text-stone-900">
              Adicionar ao dia {DAYS_OF_WEEK.find((d) => d.id === addRecipeDay)?.label}
            </h3>
            <p className="text-xs text-stone-600 mt-1">
              Escolha uma receita para ocupar este dia no cardápio:
            </p>

            <div className="mt-4 overflow-y-auto space-y-2 flex-1 pr-1">
              {recipes.map((r) => (
                <div
                  key={r.id}
                  onClick={() => {
                    assignRecipeToDay(addRecipeDay, r);
                    setAddRecipeDay(null);
                  }}
                  className="p-3 rounded-xl border border-stone-200 hover:border-amber-400 hover:bg-amber-50/50 cursor-pointer transition-all flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-stone-500">
                      <span>{r.categoryEmoji}</span>
                      <span>{r.categoryName}</span>
                      <span>·</span>
                      <span>{r.timeMinutes || r.preparation_time_minutes || 30}min</span>
                    </div>
                    <h4 className="text-sm font-bold text-stone-900 mt-0.5">
                      {r.title}
                    </h4>
                  </div>
                  <span className="text-xs font-semibold text-amber-900 px-2.5 py-1 rounded-lg bg-amber-100/60 shrink-0">
                    + Incluir
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAddRecipeDay(null)}
              className="mt-4 w-full py-2.5 rounded-xl bg-stone-100 text-stone-700 text-xs font-semibold hover:bg-stone-200 transition-colors"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
