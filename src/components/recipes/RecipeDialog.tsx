import { Copy, X } from 'lucide-react';
import { useChef } from '../../context/ChefContext';
import { CATEGORIES, DIFFICULTY_LABELS } from '../../data/catalog';
import type { Ingredient, Recipe } from '../../types';
import { recipeToText } from '../../utils/recipe';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { CATEGORY_STYLE } from './categoryStyle';
import { FavoriteButton, PlanButton } from './RecipeActions';

function IngredientGroup({ title, items }: { title: string; items: Ingredient[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h4 className="mb-1 font-bold">{title}</h4>
      <ul>
        {items.map((item) => (
          <li
            key={item.name}
            className="flex justify-between gap-4 border-b border-petroleo/10 py-1.5 last:border-0"
          >
            <span>{item.name}</span>
            <span className="text-right text-fumaca">{item.quantity}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RecipeDialog({ recipe }: { recipe: Recipe }) {
  const { closeRecipe, showToast, showError } = useChef();
  const category = CATEGORIES.find(({ id }) => id === recipe.category)!;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(recipeToText(recipe));
      showToast('Receita copiada. É só colar onde quiser.');
    } catch {
      showError('Seu navegador não deixou copiar a receita.');
    }
  }

  return (
    <Dialog label={recipe.name} onClose={closeRecipe} className="max-w-3xl">
      <div
        className={`flex items-center justify-between pr-2 pl-5 sm:pl-8 ${CATEGORY_STYLE[recipe.category]}`}
      >
        <p className="font-bold">{category.name}</p>
        <button
          type="button"
          aria-label="Fechar receita"
          onClick={closeRecipe}
          className="grid size-12 place-items-center focus-visible:outline-current"
        >
          <X className="size-6" aria-hidden />
        </button>
      </div>

      <div className="p-5 sm:p-8">
        <h2 className="text-3xl sm:text-4xl">{recipe.name}</h2>
        <p className="mt-2 text-fumaca">
          {recipe.preparation_time_minutes} min, {DIFFICULTY_LABELS[recipe.difficulty].toLowerCase()}, serve{' '}
          {recipe.servings}
        </p>
        <p className="mt-3 max-w-prose text-lg">{recipe.description}</p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <PlanButton recipe={recipe} />
          <Button variant="secondary" onClick={handleCopy}>
            <Copy className="size-5" aria-hidden />
            Copiar
          </Button>
          <FavoriteButton recipe={recipe} />
        </div>

        <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-[5fr_7fr]">
          <div className="space-y-5">
            <h3 className="text-2xl">Ingredientes</h3>
            <IngredientGroup title="Falta comprar" items={recipe.additional_ingredients} />
            <IngredientGroup title="Você já tem" items={recipe.available_ingredients} />
            <IngredientGroup title="Básicos da despensa" items={recipe.basic_pantry_ingredients} />
          </div>
          <div>
            <h3 className="text-2xl">Modo de preparo</h3>
            <ol className="mt-4 space-y-4">
              {recipe.steps.map((step, index) => (
                <li key={index} className="grid grid-cols-[2rem_1fr] text-lg leading-relaxed">
                  <span className="font-display font-bold text-tomate">{index + 1}</span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </Dialog>
  );
}
