import { GripVertical, Plus, X } from 'lucide-react';
import { useState, type DragEvent } from 'react';
import { useChef } from '../../context/ChefContext';
import { DAYS } from '../../data/catalog';
import type { DayOfWeek } from '../../types';
import { pluralize } from '../../utils/text';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { EmptyState } from '../ui/EmptyState';
import { PageHeader } from '../ui/PageHeader';

type Day = (typeof DAYS)[number];

function PickRecipeDialog({ day, onClose }: { day: Day; onClose: () => void }) {
  const { favoriteRecipes, search, isPlanned, assignToDay } = useChef();
  const candidates = new Map(
    [...favoriteRecipes, ...(search.results?.recipes ?? [])].map((recipe) => [recipe.id, recipe]),
  );
  const available = [...candidates.values()].filter((recipe) => !isPlanned(recipe.id));

  return (
    <Dialog label={`Escolher receita para ${day.label}`} onClose={onClose}>
      <h2 className="text-2xl">Receita de {day.label.toLowerCase()}</h2>
      {available.length === 0 ? (
        <p className="mt-3 text-fumaca">
          Aqui aparecem seus favoritos e as últimas ideias do Chef que ainda não estão no cardápio. No momento
          não há nenhuma.
        </p>
      ) : (
        <ul className="mt-3">
          {available.map((recipe) => (
            <li key={recipe.id} className="border-b border-petroleo/10 last:border-0">
              <button
                type="button"
                onClick={() => {
                  assignToDay(day.id, recipe);
                  onClose();
                }}
                className="flex min-h-14 w-full items-center justify-between gap-4 py-2 text-left hover:text-tomate"
              >
                <span className="font-semibold">{recipe.name}</span>
                <span className="shrink-0 text-fumaca">{recipe.preparation_time_minutes} min</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button variant="secondary" onClick={onClose} className="mt-4 w-full">
        Fechar
      </Button>
    </Dialog>
  );
}

interface DayRowProps {
  day: Day;
  onPick: () => void;
}

function DayRow({ day, onPick }: DayRowProps) {
  const { weeklyPlan, openRecipe, removeFromDay, moveBetweenDays } = useChef();
  const [isDropTarget, setIsDropTarget] = useState(false);
  const recipe = weeklyPlan[day.id];

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setIsDropTarget(false);
    const from = DAYS.find(({ id }) => id === event.dataTransfer.getData('text/plain'));
    if (from) moveBetweenDays(from.id, day.id);
  }

  return (
    <li
      onDragOver={(event) => {
        event.preventDefault();
        setIsDropTarget(true);
      }}
      onDragLeave={() => setIsDropTarget(false)}
      onDrop={handleDrop}
      className={`grid items-center gap-x-4 gap-y-1 border-b border-petroleo/12 py-4 sm:grid-cols-[8rem_1fr] ${
        isDropTarget ? 'bg-gema/40' : ''
      }`}
    >
      <h2 className="text-2xl">{day.label}</h2>
      {recipe ? (
        <div
          draggable
          onDragStart={(event) => event.dataTransfer.setData('text/plain', day.id)}
          className="flex items-center gap-2 sm:cursor-grab sm:gap-3"
        >
          <GripVertical className="hidden size-5 text-fumaca sm:block" aria-hidden />
          <button
            type="button"
            onClick={() => openRecipe(recipe)}
            className="min-h-11 min-w-0 flex-1 text-left text-lg leading-snug font-semibold hover:underline"
          >
            {recipe.name}
            <span className="block text-base font-normal text-fumaca">
              {recipe.preparation_time_minutes} min
            </span>
          </button>
          <select
            aria-label={`Mudar o dia de ${recipe.name}`}
            value={day.id}
            onChange={(event) => moveBetweenDays(day.id, event.target.value as DayOfWeek)}
            className="h-11 rounded-lg bg-gelo px-3 font-medium"
          >
            {DAYS.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <button
            type="button"
            aria-label={`Tirar ${recipe.name} do cardápio`}
            onClick={() => removeFromDay(day.id)}
            className="grid size-11 place-items-center rounded-lg text-fumaca hover:bg-gelo hover:text-tomate"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={onPick}
          className="flex min-h-11 items-center gap-2 font-medium text-fumaca hover:text-petroleo"
        >
          <Plus className="size-5" aria-hidden />
          Escolher receita
        </button>
      )}
    </li>
  );
}

function WeekSummary() {
  const { shoppingList, setTab } = useChef();
  const { toBuy, owned } = shoppingList;
  const names = (items: typeof toBuy) => items.map((item) => item.name.toLowerCase()).join(', ');

  return (
    <aside className="rounded-2xl bg-gelo p-6 lg:sticky lg:top-6">
      <h2 className="text-2xl">
        {toBuy.length === 0
          ? 'Nada para comprar'
          : `Falta comprar ${pluralize(toBuy.length, 'item', 'itens')}`}
      </h2>
      {toBuy.length > 0 && <p className="mt-2">{names(toBuy)}</p>}
      {owned.length > 0 && (
        <p className="mt-4 text-fumaca">
          <span className="font-semibold">Você já tem:</span> {names(owned)}
        </p>
      )}
      <Button variant="secondary" onClick={() => setTab('shopping')} className="mt-5">
        Abrir lista de compras
      </Button>
    </aside>
  );
}

export function MealPlanScreen() {
  const { plannedCount, varyWeek, clearMealPlan, setTab, favoriteRecipes } = useChef();
  const [pickingDay, setPickingDay] = useState<Day | null>(null);

  if (plannedCount === 0) {
    return (
      <>
        <PageHeader title="Cardápio da semana" />
        <EmptyState
          title="A semana está livre"
          text="Escolha uma receita por dia e a lista de compras fica pronta sozinha."
        >
          <Button onClick={() => setTab('home')}>Procurar receitas</Button>
          {favoriteRecipes.length > 0 && (
            <Button variant="secondary" onClick={() => setTab('favorites')}>
              Escolher dos favoritos
            </Button>
          )}
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Cardápio da semana"
        description={`${plannedCount} de 7 dias com receita. Tudo é salvo sozinho.`}
      >
        <Button variant="secondary" onClick={varyWeek} disabled={plannedCount < 2}>
          Variar a ordem
        </Button>
        <Button variant="quiet" onClick={clearMealPlan}>
          Esvaziar
        </Button>
      </PageHeader>

      <div className="grid items-start gap-10 lg:grid-cols-[1fr_20rem]">
        <ol className="border-t border-petroleo/12">
          {DAYS.map((day) => (
            <DayRow key={day.id} day={day} onPick={() => setPickingDay(day)} />
          ))}
        </ol>
        <WeekSummary />
      </div>

      {pickingDay && <PickRecipeDialog day={pickingDay} onClose={() => setPickingDay(null)} />}
    </>
  );
}
