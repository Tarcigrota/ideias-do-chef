import { useChef } from '../../context/ChefContext';
import { DIFFICULTY_LABELS } from '../../data/catalog';
import type { Recipe } from '../../types';
import { FavoriteButton, PlanButton } from './RecipeActions';

export function RecipeCard({ recipe }: { recipe: Recipe }) {
  const { openRecipe } = useChef();
  const missing = recipe.additional_ingredients.map((item) => item.name.toLowerCase());

  return (
    <article className="relative flex flex-col rounded-xl bg-white p-5 ring-1 ring-petroleo/12 transition-shadow hover:ring-2 hover:ring-petroleo/50">
      <div className="flex items-start gap-2">
        <h3 className="flex-1 pt-1.5 text-xl">
          {/* O ::after estende o clique ao cartão todo; os outros botões ficam acima dele. */}
          <button
            type="button"
            onClick={() => openRecipe(recipe)}
            className="text-left after:absolute after:inset-0 after:rounded-xl"
          >
            {recipe.name}
          </button>
        </h3>
        <div className="relative -mt-1 -mr-2">
          <FavoriteButton recipe={recipe} />
        </div>
      </div>

      <p className="mt-1 text-fumaca">
        {recipe.preparation_time_minutes} min, {DIFFICULTY_LABELS[recipe.difficulty].toLowerCase()}, serve{' '}
        {recipe.servings}
      </p>
      <p className="mt-3 line-clamp-2">{recipe.description}</p>

      <div className="mt-auto pt-4">
        {missing.length === 0 ? (
          <p className="font-semibold text-couve">Dá para fazer com o que você tem</p>
        ) : (
          <p>
            <span className="font-semibold">Falta comprar:</span> {missing.join(', ')}
          </p>
        )}
        <div className="relative mt-3 w-fit">
          <PlanButton recipe={recipe} />
        </div>
      </div>
    </article>
  );
}
