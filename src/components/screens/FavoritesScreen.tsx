import React from 'react';
import { useChef } from '../../context/ChefContext';
import { RecipeCard } from '../recipes/RecipeCard';
import { Heart, CalendarDays, Sparkles, ArrowRight } from 'lucide-react';

export const FavoritesScreen: React.FC = () => {
  const {
    getFavoriteRecipes,
    setActiveTab,
    hasGenerated,
    weeklyPlan,
  } = useChef();

  // Get only the recipes marked as favorite
  const favoriteRecipes = getFavoriteRecipes();

  const filledDaysCount = Object.values(weeklyPlan).filter(
    (dayRecipes) => dayRecipes && dayRecipes.length > 0
  ).length;

  return (
    <div className="py-6 sm:py-10 max-w-6xl mx-auto px-4 sm:px-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-stone-200">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-700 mb-1.5">
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            <span>Sua Coleção Pessoal</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900">
            Receitas Favoritas
          </h1>
          <p className="text-stone-600 text-sm sm:text-base mt-1 max-w-xl">
            Explore as receitas que você guardou e toque em "+ Adicionar ao cardápio" para incluí-las na sua semana.
          </p>
        </div>

        {/* Action Link to Cardápio */}
        {favoriteRecipes.length > 0 && (
          <button
            type="button"
            onClick={() => setActiveTab('mealplan')}
            className="px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <CalendarDays className="w-4 h-4 text-amber-400" />
            <span>Ver Cardápio Semanal</span>
            {filledDaysCount > 0 && (
              <span className="bg-amber-800 text-white px-2 py-0.5 rounded-full text-xs font-bold">
                {filledDaysCount}
              </span>
            )}
          </button>
        )}
      </div>

      {favoriteRecipes.length === 0 ? (
        /* Empty State */
        <div className="py-16 px-6 text-center max-w-lg mx-auto bg-white rounded-3xl border border-stone-200 shadow-xs mt-10">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4 border border-rose-100">
            <Heart className="w-8 h-8 stroke-[1.8]" />
          </div>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Você ainda não salvou nenhuma receita.
          </h2>
          <p className="text-stone-600 text-sm sm:text-base mt-2 leading-relaxed">
            Explore as ideias e toque no coração das receitas que você quiser guardar.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab(hasGenerated ? 'results' : 'home')}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-800 text-white hover:bg-amber-900 text-sm font-semibold transition-all cursor-pointer shadow-sm active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>Explorar receitas</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        /* Favorites Grid */
        <div className="mt-8 space-y-6">
          <div className="flex items-center justify-between text-xs sm:text-sm text-stone-600 px-1">
            <span>
              Mostrando <strong className="text-stone-900 font-semibold">{favoriteRecipes.length}</strong>{' '}
              {favoriteRecipes.length === 1 ? 'receita salva' : 'receitas salvas'}
            </span>
            <span className="text-stone-400 text-xs hidden sm:inline">
              Toque no coração para desfavoritar ou em "+ Adicionar ao cardápio" para planejar.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {favoriteRecipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
