import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useChef } from '../../context/ChefContext';
import { SUGGESTED_INGREDIENTS } from '../../data/catalog';
import { stripAccents } from '../../utils/text';
import { Fridge } from '../Fridge';
import { Button } from '../ui/Button';
import { inputStyle } from '../ui/Field';

export function HomeScreen() {
  const { search } = useChef();
  const { ingredients, addIngredients, removeIngredient, clearIngredients, results } = search;
  const [text, setText] = useState('');

  const kept = ingredients.map(stripAccents);
  const suggestions = SUGGESTED_INGREDIENTS.filter((name) => !kept.includes(stripAccents(name)));
  const isEmpty = ingredients.length === 0 && !text.trim();

  function handleAdd(event: FormEvent) {
    event.preventDefault();
    addIngredients(text);
    setText('');
  }

  return (
    <div className="flex flex-col gap-x-16 gap-y-4 lg:grid lg:grid-cols-[1fr_26rem] lg:grid-rows-[auto_auto_auto_1fr]">
      <div>
        <h1 className="text-[2.6rem] sm:text-6xl lg:text-7xl">O que tem na sua geladeira?</h1>
        <p className="mt-4 text-lg text-fumaca sm:text-xl">
          Você diz o que tem. O Chef mostra o que dá para fazer.
        </p>

        <form onSubmit={handleAdd} className="mt-6 sm:mt-8">
          <label htmlFor="ingredient" className="mb-1.5 block font-semibold">
            Ingrediente
          </label>
          <div className="flex gap-2">
            <input
              id="ingredient"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Frango, arroz, tomate"
              autoComplete="off"
              enterKeyHint="done"
              maxLength={200}
              className={inputStyle}
            />
            <Button type="submit" variant="secondary" className="h-12" disabled={!text.trim()}>
              Guardar
            </Button>
          </div>
        </form>
      </div>

      <section className="lg:col-start-2 lg:row-span-4 lg:row-start-1" aria-label="Ingredientes que você tem">
        <Fridge ingredients={ingredients} onRemove={removeIngredient} />
        {ingredients.length > 0 && (
          <Button variant="quiet" onClick={clearIngredients}>
            Esvaziar geladeira
          </Button>
        )}
      </section>

      <ul
        className="flex gap-2 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:py-1 sm:flex-wrap"
        aria-label="Ingredientes comuns"
      >
        {suggestions.map((name) => (
          <li key={name} className="shrink-0">
            <button
              type="button"
              onClick={() => addIngredients(name)}
              className="flex min-h-10 items-center gap-1 rounded-lg bg-gelo px-3 font-medium hover:bg-esmalte"
            >
              <Plus className="size-4" aria-hidden />
              {name}
            </button>
          </li>
        ))}
      </ul>

      {/* No celular o botão acompanha a rolagem, logo acima do menu. */}
      <div className={`sm:mt-4 ${isEmpty ? '' : 'max-md:sticky max-md:bottom-20'}`}>
        <Button
          className="min-h-14 px-7 text-lg max-sm:w-full"
          disabled={isEmpty}
          onClick={() => search.search(text)}
        >
          Ver o que dá para fazer
        </Button>
      </div>

      {results && (
        <Button variant="quiet" className="w-fit px-0" onClick={() => search.setView('results')}>
          Voltar às {results.recipes.length} ideias
        </Button>
      )}
    </div>
  );
}
