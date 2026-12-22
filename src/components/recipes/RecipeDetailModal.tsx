import React from 'react';
import { useChef } from '../../context/ChefContext';
import {
  X,
  Heart,
  Clock,
  Users,
  ChefHat,
  Check,
  CheckCircle2,
  PlusCircle,
  CalendarPlus,
  Sparkles,
  Utensils,
  Share2,
  Package,
} from 'lucide-react';

export const RecipeDetailModal: React.FC = () => {
  const {
    activeRecipe,
    closeRecipe,
    toggleFavorite,
    isFavorite,
    addToMealPlan,
    isRecipeInPlan,
    showToast,
  } = useChef();

  if (!activeRecipe) return null;

  const favorite = isFavorite(activeRecipe.id);
  const inPlan = isRecipeInPlan(activeRecipe.id);
  const displayName = activeRecipe.name || activeRecipe.title;
  const displayTime = activeRecipe.preparation_time_minutes || activeRecipe.timeMinutes;

  const handleAddToMealPlan = () => {
    if (inPlan) {
      showToast('Esta receita já está no seu cardápio!', 'info');
      return;
    }
    addToMealPlan(activeRecipe);
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(
        `*Ideias do Chef*: ${displayName}\n${activeRecipe.description}\nTempo: ${displayTime}min | Dificuldade: ${activeRecipe.difficulty}`
      );
      showToast('Receita copiada para a área de transferência!', 'success');
    }
  };

  const availableItems =
    activeRecipe.available_ingredients && activeRecipe.available_ingredients.length > 0
      ? activeRecipe.available_ingredients
      : activeRecipe.ownedIngredients?.map((s) => ({ name: s, quantity: '' })) || [];

  const additionalItems =
    activeRecipe.additional_ingredients && activeRecipe.additional_ingredients.length > 0
      ? activeRecipe.additional_ingredients
      : activeRecipe.extraIngredients?.map((s) => ({ name: s, quantity: '' })) || [];

  const pantryItems =
    activeRecipe.basic_pantry_ingredients && activeRecipe.basic_pantry_ingredients.length > 0
      ? activeRecipe.basic_pantry_ingredients
      : activeRecipe.pantryIngredients?.map((s) => ({ name: s, quantity: '' })) || [];

  const stepsList =
    activeRecipe.steps && activeRecipe.steps.length > 0
      ? activeRecipe.steps
      : activeRecipe.instructions || [];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto bg-stone-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200"
    >
      {/* Backdrop tap to close */}
      <div className="fixed inset-0" onClick={closeRecipe} />

      {/* Modal Card */}
      <div className="relative bg-white w-full max-w-2xl rounded-t-3xl sm:rounded-2xl shadow-2xl border border-stone-200/80 overflow-hidden max-h-[92vh] flex flex-col z-10">
        {/* Header Bar */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-md px-6 py-4 border-b border-stone-100 flex items-center justify-between gap-4 z-20">
          <div className="flex items-center gap-2">
            <span className="text-xl select-none">{activeRecipe.categoryEmoji}</span>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-900">
              Receita {activeRecipe.categoryName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="w-10 h-10 rounded-xl bg-stone-100 hover:bg-stone-200/70 text-stone-600 flex items-center justify-center transition-colors"
              title="Compartilhar receita"
              aria-label="Compartilhar receita"
            >
              <Share2 className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => toggleFavorite(activeRecipe.id)}
              className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                favorite
                  ? 'bg-rose-50 text-rose-600 hover:bg-rose-100'
                  : 'bg-stone-100 text-stone-500 hover:text-stone-800'
              }`}
              title={favorite ? 'Remover dos favoritos' : 'Favoritar receita'}
              aria-label={favorite ? 'Remover dos favoritos' : 'Favoritar receita'}
            >
              <Heart className={`w-5 h-5 ${favorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>

            <button
              type="button"
              onClick={closeRecipe}
              className="w-10 h-10 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 flex items-center justify-center transition-colors"
              aria-label="Fechar modal de detalhes"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto px-6 py-6 space-y-6">
          {/* Main Title & Hero description */}
          <div>
            <h2
              id="recipe-modal-title"
              className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 leading-tight"
            >
              {displayName}
            </h2>
            <p className="text-stone-600 text-base mt-2.5 leading-relaxed font-sans">
              {activeRecipe.description}
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-[#faf7f2] border border-stone-200/70 text-center">
            <div>
              <span className="text-xs text-stone-500 flex items-center justify-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-700" />
                Preparo
              </span>
              <span className="block text-base font-semibold text-stone-900 mt-0.5">
                {displayTime} min
              </span>
            </div>

            <div className="border-x border-stone-200">
              <span className="text-xs text-stone-500 flex items-center justify-center gap-1">
                <ChefHat className="w-3.5 h-3.5 text-amber-700" />
                Dificuldade
              </span>
              <span className="block text-base font-semibold text-stone-900 mt-0.5">
                {activeRecipe.difficulty}
              </span>
            </div>

            <div>
              <span className="text-xs text-stone-500 flex items-center justify-center gap-1">
                <Users className="w-3.5 h-3.5 text-amber-700" />
                Rendimento
              </span>
              <span className="block text-base font-semibold text-stone-900 mt-0.5">
                {activeRecipe.servings} porções
              </span>
            </div>
          </div>

          {/* INGREDIENTS SECTION: Explicitly separated in the 3 groups */}
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-1 border-b border-stone-200">
              <div className="flex items-center gap-2">
                <Utensils className="w-4 h-4 text-amber-800" />
                <h3 className="font-serif text-lg font-bold text-stone-900">
                  Ingredientes da Receita
                </h3>
              </div>
              <span className="text-xs text-stone-400">
                O que você tem e o que precisa comprar
              </span>
            </div>

            {/* 1. Ingr. que o usuário possui */}
            <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-emerald-900 font-semibold text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Coisas que você já tem ({availableItems.length})</span>
                </div>
                <span className="text-[11px] text-emerald-700 font-medium">
                  Tem em casa
                </span>
              </div>
              <ul className="space-y-2">
                {availableItems.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between text-sm text-stone-800 bg-white/80 px-3 py-1.5 rounded-lg border border-emerald-100"
                  >
                    <span className="font-medium">{item.name}</span>
                    {item.quantity && (
                      <span className="text-xs text-emerald-900 font-semibold">
                        {item.quantity}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* 2. Ingr. adicionais necessários */}
            <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2 text-amber-950 font-semibold text-sm">
                  <PlusCircle className="w-4 h-4 text-amber-800 shrink-0" />
                  <span>Você precisa comprar ({additionalItems.length})</span>
                </div>
                <span className="text-[11px] text-amber-800 font-medium">
                  Ingredientes extras
                </span>
              </div>
              <p className="text-[11px] text-stone-500 mb-3 leading-relaxed">
                Coisas extras que você vai precisar comprar para fazer essa receita.
              </p>
              {additionalItems.length === 0 ? (
                <p className="text-xs text-stone-500 italic">
                  Você não precisa comprar nada a mais para essa receita!
                </p>
              ) : (
                <ul className="space-y-2">
                  {additionalItems.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between text-sm text-stone-800 bg-white/80 px-3 py-1.5 rounded-lg border border-amber-200/60"
                    >
                      <span className="font-medium">{item.name}</span>
                      {item.quantity && (
                        <span className="text-xs text-amber-900 font-semibold">
                          {item.quantity}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* 3. Itens básicos de despensa */}
            {pantryItems.length > 0 && (
              <div className="bg-stone-50 border border-stone-200/80 rounded-2xl p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 text-stone-800 font-semibold text-sm">
                    <Package className="w-4 h-4 text-stone-500 shrink-0" />
                    <span>Ingredientes básicos ({pantryItems.length})</span>
                  </div>
                  <span className="text-[11px] text-stone-400">
                    Coisas comuns que todo mundo tem
                  </span>
                </div>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                  {pantryItems.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between text-xs text-stone-700 bg-white px-2.5 py-1.5 rounded-lg border border-stone-200"
                    >
                      <span>{item.name}</span>
                      {item.quantity && (
                        <span className="text-stone-400 font-medium">
                          {item.quantity}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Modo de Preparo */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 pb-1 border-b border-stone-200">
              <ChefHat className="w-4 h-4 text-amber-800" />
              <h3 className="font-serif text-lg font-bold text-stone-900">
                Modo de Preparo
              </h3>
            </div>

            <ol className="space-y-4">
              {stepsList.map((step, idx) => (
                <li key={idx} className="flex gap-4 items-start">
                  <span className="w-7 h-7 rounded-xl bg-stone-900 text-stone-50 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                    {idx + 1}
                  </span>
                  <p className="text-sm sm:text-base text-stone-700 leading-relaxed pt-0.5">
                    {step}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Toque do Chef (se houver) */}
          {activeRecipe.chefTips && (
            <div className="p-4 rounded-2xl bg-amber-100/40 border border-amber-300/60">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm mb-1.5">
                <Sparkles className="w-4 h-4 text-amber-700" />
                <span>Toque do Chef</span>
              </div>
              <p className="text-sm text-stone-700 leading-relaxed italic">
                "{activeRecipe.chefTips}"
              </p>
            </div>
          )}
        </div>

        {/* Modal Bottom Actions */}
        <div className="sticky bottom-0 bg-[#faf7f2] border-t border-stone-200 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 z-20">
          <button
            type="button"
            onClick={() => toggleFavorite(activeRecipe.id, activeRecipe)}
            className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
              favorite
                ? 'border-rose-300 text-rose-700 bg-rose-50 hover:bg-rose-100'
                : 'border-stone-300 text-stone-700 bg-white hover:bg-stone-50'
            }`}
          >
            <Heart className={`w-4 h-4 ${favorite ? 'fill-rose-500 text-rose-500' : 'text-stone-500'}`} />
            <span>{favorite ? '♥ Favorito' : '♡ Favoritar'}</span>
          </button>

          <div className="w-full sm:w-auto flex items-center gap-2">
            {inPlan ? (
              <button
                type="button"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-semibold transition-colors shadow-xs"
                title="Esta receita já está no seu cardápio"
              >
                <Check className="w-4 h-4 text-emerald-200 stroke-[2.5]" />
                <span>✓ No cardápio</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleAddToMealPlan}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-stone-900 hover:bg-stone-800 active:scale-95 text-white rounded-xl text-sm font-semibold transition-all shadow-sm cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 text-amber-400" />
                <span>+ Incluir no cardápio</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
