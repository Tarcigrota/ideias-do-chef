import React, { useState } from 'react';
import { useChef } from '../../context/ChefContext';
import { RecipeCard } from '../recipes/RecipeCard';
import { RecipeCategory } from '../../types';
import { CATEGORY_DETAILS } from '../../data/mockRecipes';
import {
  Sparkles,
  ArrowLeft,
  Heart,
  SlidersHorizontal,
  CalendarDays,
  Info,
  RefreshCw,
  AlertTriangle,
  ChefHat,
  CookingPot,
  Flame,
  Plus,
} from 'lucide-react';

const CATEGORIES_ORDER: RecipeCategory[] = ['pratica', 'facil', 'diferentona', 'elaborada'];

export const ResultsScreen: React.FC = () => {
  const {
    generatedRecipes,
    hasGenerated,
    isGenerating,
    generationError,
    currentSearchQuery,
    setActiveTab,
    ingredientsInput,
    setIngredientsInput,
    handleGenerateIdeas,
    favoriteIds,
    retryGeneration,
    startNewSearch,
  } = useChef();

  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'all' | RecipeCategory>('all');
  const [isEditingQuery, setIsEditingQuery] = useState(false);

  // Group recipes by category using the generated recipes
  const displayRecipes = generatedRecipes;

  const groupedRecipes: Record<RecipeCategory, typeof displayRecipes> = {
    pratica: displayRecipes.filter((r) => r.category === 'pratica'),
    facil: displayRecipes.filter((r) => r.category === 'facil'),
    diferentona: displayRecipes.filter((r) => r.category === 'diferentona'),
    elaborada: displayRecipes.filter((r) => r.category === 'elaborada'),
  };

  const handleUpdateIngredients = (e: React.FormEvent) => {
    e.preventDefault();
    handleGenerateIdeas(ingredientsInput);
    setIsEditingQuery(false);
  };

  // 1. LOADING STATE: Rich culinary animation and feedback
  if (isGenerating) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center py-16 px-4 max-w-xl mx-auto text-center">
        <div className="relative mb-8">
          {/* Pulsing glow background */}
          <div className="absolute -inset-4 rounded-full bg-amber-200/50 blur-xl animate-pulse" />

          {/* Central chef icon with spin ring */}
          <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-tr from-amber-800 to-orange-700 text-white flex items-center justify-center shadow-xl shadow-amber-900/20">
            <CookingPot className="w-12 h-12 stroke-[1.8] animate-bounce" />
          </div>

          <div className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-stone-900 text-amber-400 flex items-center justify-center shadow-md">
            <Sparkles className="w-5 h-5 animate-spin" style={{ animationDuration: '4s' }} />
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold uppercase tracking-wider mb-3">
          <Flame className="w-3.5 h-3.5 text-orange-600 animate-pulse" />
          <span>O Chef está preparando as ideias</span>
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
          O Chef está pensando nas suas receitas...
        </h2>

        <p className="text-stone-600 text-sm sm:text-base mt-3 leading-relaxed">
          Analisando <strong>"{currentSearchQuery || ingredientsInput}"</strong> para sugerir 16 ideias variadas de receitas para você.
        </p>

        {/* Categories being prepared */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full text-xs">
          <div className="p-3 rounded-xl bg-white border border-amber-200/70 shadow-2xs flex flex-col items-center">
            <span className="text-xl">⚡</span>
            <span className="font-semibold text-stone-900 mt-1">4 Práticas</span>
            <span className="text-[10px] text-stone-400">Pouca louça</span>
          </div>

          <div className="p-3 rounded-xl bg-white border border-emerald-200/70 shadow-2xs flex flex-col items-center">
            <span className="text-xl">😊</span>
            <span className="font-semibold text-stone-900 mt-1">4 Fáceis</span>
            <span className="text-[10px] text-stone-400">Sabor caseiro</span>
          </div>

          <div className="p-3 rounded-xl bg-white border border-purple-200/70 shadow-2xs flex flex-col items-center">
            <span className="text-xl">🤪</span>
            <span className="font-semibold text-stone-900 mt-1">4 Diferentonas</span>
            <span className="text-[10px] text-stone-400">Criativas</span>
          </div>

          <div className="p-3 rounded-xl bg-white border border-orange-200/70 shadow-2xs flex flex-col items-center">
            <span className="text-xl">👨‍🍳</span>
            <span className="font-semibold text-stone-900 mt-1">4 Elaboradas</span>
            <span className="text-[10px] text-stone-400">Caprichadas</span>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-stone-400">
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          <span>Separando o que você tem e organizando o passo a passo</span>
        </div>
      </div>
    );
  }

  // 2. ERROR STATE: Friendly recovery
  if (generationError && displayRecipes.length === 0) {
    return (
      <div className="py-16 max-w-xl mx-auto px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-800 border border-amber-200 flex items-center justify-center mx-auto mb-4">
          <AlertTriangle className="w-8 h-8 stroke-[1.8]" />
        </div>

        <h2 className="font-serif text-2xl font-bold text-stone-900">
          Não foi possível gerar as receitas no momento
        </h2>

        <p className="text-stone-600 text-sm mt-2 leading-relaxed">
          {generationError}
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={retryGeneration}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Tentar novamente</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-white border border-stone-300 text-stone-700 hover:bg-stone-50 font-semibold text-sm transition-colors"
          >
            Modificar ingredientes
          </button>
        </div>
      </div>
    );
  }

  // 3. EMPTY STATE: If arrived at results without running generation yet
  if (!hasGenerated && displayRecipes.length === 0) {
    return (
      <div className="py-16 max-w-lg mx-auto px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-100/70 text-amber-900 flex items-center justify-center mx-auto mb-4">
          <ChefHat className="w-8 h-8 stroke-[1.8]" />
        </div>

        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
          Pronto para descobrir o que dá para fazer?
        </h2>

        <p className="text-stone-600 text-sm sm:text-base mt-2 leading-relaxed">
          Diga o que você tem na cozinha para o Chef sugerir 16 ideias de receitas para o seu dia a dia.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => handleGenerateIdeas()}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shadow-md shadow-amber-900/20"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Gerar ideias com "{ingredientsInput}"</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-sm font-semibold transition-colors"
          >
            Voltar ao Início
          </button>
        </div>
      </div>
    );
  }

  // 4. MAIN RESULTS VIEW: Real recipes generated by Gemini, grouped in 4 distinct categories
  const totalCount = displayRecipes.length;

  return (
    <div className="py-6 sm:py-10 max-w-6xl mx-auto px-4 sm:px-6">
      {/* Top Breadcrumb & Actions */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-stone-500 uppercase tracking-wider">
            {totalCount} receitas geradas
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('favorites')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-800 py-1.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 transition-colors"
          >
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            <span>Favoritos ({favoriteIds.size})</span>
          </button>
        </div>
      </div>

      {/* Query Banner / Ingredients Context with Persistent Input */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200/90 shadow-xs mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-900 mb-1">
              <Sparkles className="w-4 h-4 text-amber-700" />
              <span>Ideias do Chef com o que você tem</span>
            </div>
            <p className="text-stone-900 font-serif text-xl sm:text-2xl font-bold">
              "{currentSearchQuery || ingredientsInput}"
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={startNewSearch}
              className="text-xs font-semibold text-stone-700 hover:text-stone-900 px-3.5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200/80 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
              title="Limpar a consulta atual e começar uma nova pesquisa do zero"
            >
              <Plus className="w-3.5 h-3.5 text-stone-600" />
              <span>Fazer nova pesquisa</span>
            </button>

            <button
              type="button"
              onClick={() => handleGenerateIdeas(currentSearchQuery || ingredientsInput)}
              className="text-xs font-semibold text-amber-950 hover:text-amber-900 px-4 py-2.5 rounded-xl bg-amber-100/80 hover:bg-amber-200/80 transition-colors flex items-center gap-1.5 shadow-2xs cursor-pointer"
              title="Gerar novas ideias com os mesmos ingredientes"
            >
              <RefreshCw className="w-3.5 h-3.5 text-amber-800" />
              <span>Gerar novas ideias</span>
            </button>
          </div>
        </div>

        {/* Persistent Ingredients Input Form */}
        <form
          onSubmit={handleUpdateIngredients}
          className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row gap-2.5 items-stretch"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={ingredientsInput}
              onChange={(e) => setIngredientsInput(e.target.value)}
              placeholder="Digite ou altere os ingredientes..."
              className="w-full h-12 pl-4 pr-10 rounded-xl bg-stone-50 border border-stone-300 text-stone-900 placeholder:text-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:bg-white transition-all"
            />
            {ingredientsInput && (
              <button
                type="button"
                onClick={() => setIngredientsInput('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-stone-400 hover:text-stone-700 p-1"
                title="Limpar campo"
              >
                ✕
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={isGenerating}
            className="h-12 px-6 bg-gradient-to-r from-amber-800 to-orange-800 hover:from-amber-900 hover:to-orange-900 text-white font-semibold text-sm rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-sm shrink-0 disabled:opacity-75"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Gerar ideias</span>
          </button>
        </form>
      </div>

      {/* Concept Reminder: Variety Principle */}
      <div className="mb-8 p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70 flex items-start gap-3 text-xs sm:text-sm text-amber-950 leading-relaxed">
        <Info className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
        <div>
          <strong className="font-semibold">O Chef sugere, você decide:</strong> Para os seus ingredientes, sugerimos {totalCount} ideias de receitas em 4 estilos diferentes. Conheça as opções, favorite as que mais gostar e adicione ao seu cardápio!
        </div>
      </div>

      {/* Category Navigation Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-8 no-scrollbar">
        <button
          type="button"
          onClick={() => setActiveCategoryFilter('all')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
            activeCategoryFilter === 'all'
              ? 'bg-stone-900 text-white shadow-sm'
              : 'bg-white border border-stone-200 text-stone-600 hover:text-stone-950 hover:bg-stone-50'
          }`}
        >
          Todas as Categorias ({totalCount})
        </button>

        {CATEGORIES_ORDER.map((catKey) => {
          const cat = CATEGORY_DETAILS[catKey];
          const count = groupedRecipes[catKey].length;
          const isSelected = activeCategoryFilter === catKey;

          return (
            <button
              key={catKey}
              type="button"
              onClick={() => setActiveCategoryFilter(catKey)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-amber-900 text-white shadow-sm'
                  : 'bg-white border border-stone-200 text-stone-600 hover:text-stone-950 hover:bg-stone-50'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.name}</span>
              <span className="opacity-70 text-xs font-normal">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Grouped Category Sections: 4 Distinct Culinary Styles */}
      <div className="space-y-12">
        {CATEGORIES_ORDER.map((categoryKey) => {
          if (activeCategoryFilter !== 'all' && activeCategoryFilter !== categoryKey) {
            return null;
          }

          const categoryInfo = CATEGORY_DETAILS[categoryKey];
          const catRecipes = groupedRecipes[categoryKey];

          return (
            <section key={categoryKey} className="space-y-4">
              {/* Category Header */}
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 pb-3 border-b border-stone-200">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl select-none">{categoryInfo.emoji}</span>
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-stone-900">
                      Receitas {categoryInfo.name}
                    </h2>
                    <p className="text-xs sm:text-sm text-stone-500 font-sans mt-0.5">
                      {categoryInfo.description}
                    </p>
                  </div>
                </div>

                <span className="text-xs text-stone-500 self-start sm:self-auto font-medium">
                  {catRecipes.length} receita{catRecipes.length > 1 ? 's' : ''}
                </span>
              </div>

              {/* Recipe Cards Grid */}
              {catRecipes.length === 0 ? (
                <div className="p-8 text-center bg-stone-50 rounded-2xl border border-dashed border-stone-200 text-xs text-stone-400">
                  Nenhuma receita nesta categoria para estes ingredientes.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {catRecipes.map((recipe) => (
                    <RecipeCard key={recipe.id} recipe={recipe} />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* Bottom Sticky Action / Teaser for Meal Planning */}
      <div className="mt-14 p-6 rounded-3xl bg-gradient-to-br from-stone-900 to-amber-950 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div>
          <h3 className="font-serif text-xl sm:text-2xl font-bold text-amber-100">
            Gostou das receitas?
          </h3>
          <p className="text-xs sm:text-sm text-stone-300 mt-1 max-w-lg">
            Favorite as receitas que mais gostou para depois montar o seu cardápio da semana e ver o que precisa comprar.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setActiveTab('favorites')}
            className="flex-1 sm:flex-none px-5 py-3 rounded-xl bg-white text-stone-900 hover:bg-stone-100 font-semibold text-sm transition-colors flex items-center justify-center gap-2 shrink-0 shadow-sm"
          >
            <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
            <span>Ver Favoritos ({favoriteIds.size})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('mealplan')}
            className="flex-1 sm:flex-none px-5 py-3 rounded-xl bg-amber-800 hover:bg-amber-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 shrink-0 shadow-sm"
          >
            <CalendarDays className="w-4 h-4 text-amber-200" />
            <span>Cardápio</span>
          </button>
        </div>
      </div>
    </div>
  );
};
