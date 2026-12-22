import React from 'react';
import { Recipe } from '../../types';
import { useChef } from '../../context/ChefContext';
import {
  Clock,
  ChefHat,
  Heart,
  ChevronRight,
  CheckCircle2,
  PlusCircle,
  Package,
  CalendarPlus,
  Check,
} from 'lucide-react';
import { CATEGORY_DETAILS } from '../../data/mockRecipes';

interface RecipeCardProps {
  recipe: Recipe;
  onOpen?: () => void;
  selectionMode?: boolean;
  isSelected?: boolean;
  onToggleSelect?: () => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  onOpen,
  selectionMode = false,
  isSelected = false,
  onToggleSelect,
}) => {
  const { toggleFavorite, isFavorite, openRecipe, isRecipeInPlan, addToMealPlan } = useChef();
  const favorite = isFavorite(recipe.id);
  const inPlan = isRecipeInPlan(recipe.id);
  const categoryInfo = CATEGORY_DETAILS[recipe.category] || CATEGORY_DETAILS.pratica;

  const handleCardClick = (e: React.MouseEvent) => {
    // If clicking on a button, don't trigger card click
    if ((e.target as HTMLElement).closest('button')) {
      return;
    }
    if (selectionMode && onToggleSelect) {
      onToggleSelect();
    } else if (onOpen) {
      onOpen();
    } else {
      openRecipe(recipe);
    }
  };

  const availableCount =
    recipe.available_ingredients?.length ?? recipe.ownedIngredients?.length ?? 0;
  const additionalCount =
    recipe.additional_ingredients?.length ?? recipe.extraIngredients?.length ?? 0;
  const pantryCount =
    recipe.basic_pantry_ingredients?.length ?? recipe.pantryIngredients?.length ?? 0;

  const displayName = recipe.name || recipe.title;
  const displayTime = recipe.preparation_time_minutes || recipe.timeMinutes;

  return (
    <article
      onClick={handleCardClick}
      className={`group relative bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between cursor-pointer overflow-hidden ${
        isSelected
          ? 'border-amber-700 ring-2 ring-amber-700/30 shadow-md'
          : 'border-stone-200/90 hover:border-amber-400/80 hover:shadow-lg shadow-xs'
      }`}
    >
      {/* Top Header Strip / Category Info */}
      <div className="p-5 pb-3">
        <div className="flex items-start justify-between gap-3 mb-2.5">
          {/* Category identification */}
          <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase">
            <span className="text-base select-none">{recipe.categoryEmoji || categoryInfo.emoji}</span>
            <span className="text-amber-900">{recipe.categoryName || categoryInfo.name}</span>
            <span className="text-stone-300 font-light select-none">/</span>
            <span className="text-stone-500 font-normal capitalize">{recipe.difficulty}</span>
          </div>

          {/* Action buttons: Favorite Heart Button */}
          <div className="flex items-center gap-2 -mr-1 -mt-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(recipe.id, recipe);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                favorite
                  ? 'bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200'
                  : 'bg-stone-100/90 text-stone-600 hover:text-stone-900 hover:bg-stone-200/80 border border-stone-200'
              }`}
              title={favorite ? 'Remover dos favoritos' : 'Favoritar receita'}
              aria-label={favorite ? 'Favorito' : 'Favoritar'}
            >
              <Heart
                className={`w-3.5 h-3.5 transition-transform active:scale-125 ${
                  favorite ? 'fill-rose-500 text-rose-500' : 'text-stone-400 stroke-[2]'
                }`}
              />
              <span className="text-[11px]">{favorite ? 'Favorito' : 'Favoritar'}</span>
            </button>
          </div>
        </div>

        {/* Recipe Title */}
        <h3 className="font-serif text-lg md:text-xl font-bold text-stone-900 leading-snug group-hover:text-amber-900 transition-colors">
          {displayName}
        </h3>

        {/* Recipe Description */}
        <p className="text-stone-600 text-sm mt-2 line-clamp-2 leading-relaxed">
          {recipe.description}
        </p>
      </div>

      {/* Mid Section: Ingredients Status & Metadata */}
      <div className="px-5 py-3 border-t border-stone-100/90 bg-[#fdfcf9]/80 flex flex-col gap-2.5">
        {/* Unboxed Metadata Line with typographic separators */}
        <div className="flex items-center gap-2 text-xs text-stone-600">
          <span className="flex items-center gap-1 font-medium">
            <Clock className="w-3.5 h-3.5 text-stone-500" />
            {displayTime} min
          </span>
          <span aria-hidden="true" className="text-stone-300">·</span>
          <span>{recipe.servings} porções</span>
          <span aria-hidden="true" className="text-stone-300">·</span>
          <span className="text-stone-500 italic">{recipe.categoryTagline || categoryInfo.description}</span>
        </div>

        {/* The Ingredients Categorizations */}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-xs pt-1">
          <div className="flex items-center gap-1 text-emerald-800 font-medium" title="Coisas que você já tem em casa">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>{availableCount} que você tem</span>
          </div>

          <span className="text-stone-300" aria-hidden="true">•</span>

          <div className="flex items-center gap-1 text-stone-600" title="Ingredientes extras que você precisa comprar">
            <PlusCircle className="w-3.5 h-3.5 text-amber-700/80 shrink-0" />
            <span>{additionalCount} para comprar</span>
          </div>

          {pantryCount > 0 && (
            <>
              <span className="text-stone-300 hidden sm:inline" aria-hidden="true">•</span>
              <div className="hidden sm:flex items-center gap-1 text-stone-500" title="Ingredientes básicos do dia a dia">
                <Package className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                <span>{pantryCount} básicos</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Bottom Footer Actions: "Adicionar ao cardápio" / "✓ No cardápio" & "Ver receita" */}
      <div className="p-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2 bg-white">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openRecipe(recipe);
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-stone-900 py-1.5 px-2.5 rounded-lg hover:bg-stone-100 transition-colors"
        >
          <ChefHat className="w-3.5 h-3.5 text-amber-700" />
          <span>Ver receita</span>
        </button>

        {inPlan ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-100/90 text-emerald-800 border border-emerald-300 cursor-default"
            title="Esta receita já está no seu cardápio semanal"
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>✓ No cardápio</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              addToMealPlan(recipe);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-900 hover:bg-stone-800 text-white transition-all shadow-xs cursor-pointer active:scale-95"
            title="Adicionar diretamente ao próximo dia disponível no cardápio"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-amber-400" />
            <span>+ Adicionar ao cardápio</span>
          </button>
        )}
      </div>
    </article>
  );
};
