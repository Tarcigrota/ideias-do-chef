import { CalendarPlus, Check, Heart } from 'lucide-react';
import { useChef } from '../../context/ChefContext';
import type { Recipe } from '../../types';
import { Button } from '../ui/Button';

export function FavoriteButton({ recipe }: { recipe: Recipe }) {
  const { isFavorite, toggleFavorite } = useChef();
  const favorite = isFavorite(recipe.id);
  return (
    <button
      type="button"
      aria-pressed={favorite}
      aria-label={`Favoritar ${recipe.name}`}
      onClick={() => toggleFavorite(recipe)}
      className="grid size-11 shrink-0 place-items-center rounded-lg text-fumaca hover:bg-gelo aria-pressed:text-tomate"
    >
      <Heart className={`size-6 ${favorite ? 'fill-current' : ''}`} aria-hidden />
    </button>
  );
}

export function PlanButton({ recipe }: { recipe: Recipe }) {
  const { isPlanned, addToFirstFreeDay } = useChef();
  if (isPlanned(recipe.id)) {
    return (
      <span className="inline-flex min-h-11 items-center gap-2 px-1 font-semibold text-couve">
        <Check className="size-5" aria-hidden />
        No cardápio
      </span>
    );
  }
  return (
    <Button variant="secondary" onClick={() => addToFirstFreeDay(recipe)}>
      <CalendarPlus className="size-5" aria-hidden />
      Pôr no cardápio
    </Button>
  );
}
