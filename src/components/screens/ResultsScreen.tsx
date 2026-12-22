import { useState } from 'react';
import { useChef } from '../../context/ChefContext';
import { CATEGORIES } from '../../data/catalog';
import type { RecipeCategory } from '../../types';
import { Fridge } from '../Fridge';
import { CATEGORY_STYLE } from '../recipes/categoryStyle';
import { RecipeCard } from '../recipes/RecipeCard';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { PageHeader } from '../ui/PageHeader';

const listFormat = new Intl.ListFormat('pt-BR');
const toSentence = (ingredients: string[]) =>
  listFormat.format(ingredients.map((name) => name.toLowerCase()));

function LoadingIdeas({ ingredients }: { ingredients: string[] }) {
  return (
    <div className="grid items-start gap-x-16 gap-y-10 lg:grid-cols-[1fr_26rem]">
      <div role="status">
        <h1 className="text-5xl sm:text-6xl">O Chef está olhando sua geladeira</h1>
        <p className="mt-4 max-w-prose text-xl text-fumaca">
          São 16 receitas com {toSentence(ingredients)}. Pode levar até um minuto.
        </p>
        <div className="mt-8 h-2 max-w-md overflow-hidden rounded-full bg-gelo">
          <div className="h-full w-full animate-pulse rounded-full bg-tomate" />
        </div>
      </div>
      <Fridge ingredients={ingredients} className="max-lg:hidden" />
    </div>
  );
}

export function ResultsScreen() {
  const { search } = useChef();
  const { view, setView, results, error, ingredients } = search;
  const [filter, setFilter] = useState<RecipeCategory | null>(null);

  if (view === 'loading') return <LoadingIdeas ingredients={ingredients} />;

  if (view === 'error' || !results) {
    return (
      <EmptyState title="As receitas não saíram desta vez" text={error}>
        <Button onClick={() => search.search()}>Tentar de novo</Button>
        <Button variant="secondary" onClick={() => setView('form')}>
          Trocar ingredientes
        </Button>
      </EmptyState>
    );
  }

  const groups = CATEGORIES.map((category) => ({
    ...category,
    recipes: results.recipes.filter((recipe) => recipe.category === category.id),
  })).filter((group) => group.recipes.length > 0);

  const filters = [{ id: null, name: 'Todas' }, ...groups];

  return (
    <>
      <PageHeader
        title={`${results.recipes.length} ideias para hoje`}
        description={`Com ${toSentence(results.ingredients)}.`}
      >
        <Button onClick={() => setView('form')}>Trocar ingredientes</Button>
        <Button variant="secondary" onClick={() => search.search()}>
          Pedir outras ideias
        </Button>
      </PageHeader>

      <div className="mb-10 flex flex-wrap gap-2" role="group" aria-label="Filtrar por estilo">
        {filters.map(({ id, name }) => (
          <button
            key={name}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className="min-h-11 rounded-lg bg-gelo px-4 font-semibold hover:bg-esmalte aria-pressed:bg-petroleo aria-pressed:text-white"
          >
            {name}
          </button>
        ))}
      </div>

      <div className="space-y-14">
        {groups
          .filter(({ id }) => !filter || id === filter)
          .map(({ id, name, emoji, description, recipes }) => (
            <section key={id} className="grid items-start gap-5 lg:grid-cols-[15rem_1fr]">
              <div className={`rounded-xl p-5 lg:sticky lg:top-6 ${CATEGORY_STYLE[id]}`}>
                <h2 className="flex justify-between gap-2 text-2xl">
                  {name} <span aria-hidden>{emoji}</span>
                </h2>
                <p className="mt-1">{description}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {recipes.map((recipe) => (
                  <RecipeCard key={recipe.id} recipe={recipe} />
                ))}
              </div>
            </section>
          ))}
      </div>
    </>
  );
}
