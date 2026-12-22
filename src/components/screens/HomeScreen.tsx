import React from 'react';
import { useChef } from '../../context/ChefContext';
import { useAuth } from '../../context/AuthContext';
import { ResultsScreen } from './ResultsScreen';
import { Sparkles, ChefHat, Plus, ArrowRight, CornerDownLeft } from 'lucide-react';
import { SUGGESTED_INGREDIENTS } from '../../data/mockRecipes';

export const HomeScreen: React.FC = () => {
  const {
    ingredientsInput,
    setIngredientsInput,
    handleGenerateIdeas,
    setActiveTab,
    isGenerating,
    hasGenerated,
    generatedRecipes,
    currentSearchQuery,
  } = useChef();

  // Se existir uma consulta ativa (receitas geradas na sessão ou restauradas da última geração),
  // exibe os resultados dessa consulta sem chamar o Gemini.
  if (hasGenerated && generatedRecipes.length > 0) {
    return <ResultsScreen />;
  }

  const { userName } = useAuth();

  const handleAddIngredient = (ingredient: string) => {
    const trimmed = ingredientsInput.trim();
    if (!trimmed) {
      setIngredientsInput(ingredient);
      return;
    }

    const items = trimmed
      .split(',')
      .map((i) => i.trim().toLowerCase());

    if (items.includes(ingredient.toLowerCase())) {
      return;
    }

    setIngredientsInput(`${trimmed}, ${ingredient}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleGenerateIdeas();
    }
  };

  const currentCount = ingredientsInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean).length;

  return (
    <div className="min-h-[85vh] flex flex-col justify-center py-8 md:py-16">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 w-full text-center">
        {/* Editorial Subtitle / Kicker */}
        <div className="flex flex-col items-center gap-2 mb-6">
          {userName && (
            <div className="text-sm font-semibold text-amber-900 bg-amber-50 border border-amber-200/80 px-4 py-1 rounded-full shadow-2xs">
              Olá, {userName}! 👋
            </div>
          )}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/70 border border-amber-200/80 text-amber-950 text-xs font-semibold uppercase tracking-wider">
            <ChefHat className="w-3.5 h-3.5 text-amber-800" />
            <span>Comida boa com o que você tem</span>
          </div>
        </div>

        {/* Main Headline */}
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-stone-900 leading-[1.12]">
          Ideias do Chef
        </h1>

        {/* Short proposal tagline strictly matching user request */}
        <p className="mt-4 text-lg sm:text-xl md:text-2xl text-stone-600 font-sans max-w-xl mx-auto leading-relaxed">
          Você diz o que tem. <br className="hidden sm:inline" />
          <span className="text-amber-950 font-medium">O Chef mostra o que dá para fazer.</span>
        </p>

        {/* Quick Recovery Banner if user already has an active generated batch */}
        {hasGenerated && generatedRecipes.length > 0 && (
          <div className="mt-8 p-4 sm:p-5 rounded-2xl bg-amber-50/90 border border-amber-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900 block">
                Sua última pesquisa está pronta
              </span>
              <span className="font-serif font-bold text-stone-900 text-sm sm:text-base">
                "{currentSearchQuery}" ({generatedRecipes.length} receitas geradas)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('results')}
              className="px-4 py-2.5 rounded-xl bg-amber-800 hover:bg-amber-900 text-white text-xs font-semibold shadow-xs flex items-center justify-center gap-1.5 transition-all shrink-0 cursor-pointer"
            >
              <span>Ver receitas geradas</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Core Input Card */}
        <div className="mt-6 bg-white p-4 sm:p-6 rounded-3xl border border-stone-200 shadow-xl shadow-stone-200/50 text-left transition-all">
          <label htmlFor="ingredients-input" className="block text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
            O que você tem na cozinha ou na geladeira?
          </label>

          <div className="relative flex flex-col sm:flex-row items-stretch gap-2.5">
            <div className="relative flex-1">
              <input
                id="ingredients-input"
                type="text"
                value={ingredientsInput}
                onChange={(e) => setIngredientsInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ex: Peito de frango, cenoura, arroz, tomate..."
                className="w-full h-14 pl-4 pr-10 rounded-2xl bg-stone-50/80 border border-stone-300 text-stone-900 placeholder:text-stone-400 text-base sm:text-lg focus:outline-none focus:ring-2 focus:ring-amber-700 focus:bg-white transition-all"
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
              type="button"
              disabled={isGenerating}
              onClick={() => handleGenerateIdeas()}
              className="h-14 px-7 rounded-2xl bg-gradient-to-r from-amber-800 to-orange-800 hover:from-amber-900 hover:to-orange-900 text-white font-semibold text-base flex items-center justify-center gap-2 shadow-md shadow-amber-900/20 active:scale-[0.98] transition-all cursor-pointer shrink-0 disabled:opacity-75 disabled:cursor-not-allowed"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-amber-300 border-t-transparent rounded-full animate-spin" />
                  <span>O Chef está pensando...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-amber-300" />
                  <span>Gerar ideias</span>
                  <ArrowRight className="w-4 h-4 ml-0.5" />
                </>
              )}
            </button>
          </div>

          {/* Quick Helpers & Suggestion Chips */}
          <div className="mt-5 pt-4 border-t border-stone-100">
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs text-stone-500 font-medium">
                Toque para adicionar ingredientes rápidos:
              </span>
              {currentCount > 0 && (
                <span className="text-xs text-amber-900 font-semibold">
                  {currentCount} ingrediente{currentCount > 1 ? 's' : ''} que você tem
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_INGREDIENTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => handleAddIngredient(item)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-amber-100/70 hover:text-amber-900 text-stone-700 text-xs font-medium transition-colors"
                >
                  <Plus className="w-3 h-3 text-stone-400" />
                  <span>{item}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Value Proposition Highlights: 4 Categories Preview */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-3 text-left">
          <div className="p-4 rounded-2xl bg-white/70 border border-stone-200/80">
            <span className="text-2xl select-none">⚡</span>
            <h3 className="font-serif font-bold text-stone-900 text-base mt-2">Práticas</h3>
            <p className="text-xs text-stone-500 mt-1">Prontas em até 20 minutos, em uma frigideira ou panela só.</p>
          </div>

          <div className="p-4 rounded-2xl bg-white/70 border border-stone-200/80">
            <span className="text-2xl select-none">😊</span>
            <h3 className="font-serif font-bold text-stone-900 text-base mt-2">Fáceis</h3>
            <p className="text-xs text-stone-500 mt-1">Comida caseira simples e gostosa que dá certo de primeira.</p>
          </div>

          <div className="p-4 rounded-2xl bg-white/70 border border-stone-200/80">
            <span className="text-2xl select-none">🤪</span>
            <h3 className="font-serif font-bold text-stone-900 text-base mt-2">Diferentonas</h3>
            <p className="text-xs text-stone-500 mt-1">Combinações criativas e toques diferentes para fugir da rotina.</p>
          </div>

          <div className="p-4 rounded-2xl bg-white/70 border border-stone-200/80">
            <span className="text-2xl select-none">👨‍🍳</span>
            <h3 className="font-serif font-bold text-stone-900 text-base mt-2">Elaboradas</h3>
            <p className="text-xs text-stone-500 mt-1">Receitas mais caprichadas para quem quer cozinhar com calma.</p>
          </div>
        </div>

        {/* Quick link to see Weekly Cardápio or Favorites */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4 text-xs text-stone-500">
          <span>Já tem receitas salvas?</span>
          <button
            onClick={() => setActiveTab('favorites')}
            className="text-amber-900 hover:text-amber-950 font-semibold underline underline-offset-4"
          >
            Ver suas receitas favoritas
          </button>
          <span>·</span>
          <button
            onClick={() => setActiveTab('mealplan')}
            className="text-amber-900 hover:text-amber-950 font-semibold underline underline-offset-4"
          >
            Ver Cardápio Semanal
          </button>
        </div>
      </div>
    </div>
  );
};
