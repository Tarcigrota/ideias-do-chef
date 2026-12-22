import { Check, Copy, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useChef } from '../../context/ChefContext';
import { pluralize } from '../../utils/text';
import { Button } from '../ui/Button';
import { Field } from '../ui/Field';
import { PageHeader } from '../ui/PageHeader';

interface Row {
  id: string;
  name: string;
  quantity: string;
  detail?: string;
  isChecked: boolean;
  onToggle: () => void;
  onRemove?: () => void;
}

function ShoppingRow({ name, quantity, detail, isChecked, onToggle, onRemove }: Row) {
  return (
    <li className="flex items-center border-b border-petroleo/12">
      <label className="flex min-h-14 flex-1 cursor-pointer items-center gap-4 py-2">
        <input type="checkbox" checked={isChecked} onChange={onToggle} className="peer sr-only" />
        <span className="grid size-7 shrink-0 place-items-center rounded-md bg-white text-transparent ring-2 ring-petroleo/40 ring-inset peer-checked:bg-couve peer-checked:text-white peer-checked:ring-couve peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-tomate">
          <Check className="size-5" strokeWidth={3} aria-hidden />
        </span>
        <span className="flex-1 text-lg leading-snug">
          <span className={isChecked ? 'text-fumaca line-through' : ''}>{name}</span>
          {detail && <span className="block text-sm text-fumaca">{detail}</span>}
        </span>
        <span className="text-right text-fumaca">{quantity}</span>
      </label>
      {onRemove && (
        <button
          type="button"
          aria-label={`Excluir ${name}`}
          onClick={onRemove}
          className="grid size-11 place-items-center text-fumaca hover:text-tomate"
        >
          <X className="size-5" aria-hidden />
        </button>
      )}
    </li>
  );
}

function AddItemForm() {
  const { addManualItem } = useChef();
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    addManualItem(name.trim(), quantity.trim());
    setName('');
    setQuantity('');
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-6 grid grid-cols-[1fr_7rem] items-end gap-2 sm:grid-cols-[1fr_9rem_auto]"
    >
      <Field
        label="Outro item"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Guardanapo"
      />
      <Field
        label="Quantidade"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        placeholder="2 pacotes"
      />
      <Button type="submit" variant="secondary" className="h-12 max-sm:col-span-2">
        Adicionar
      </Button>
    </form>
  );
}

function toText(toBuy: Row[], pantry: Row[]): string {
  const lines = (rows: Row[]) =>
    rows
      .filter((row) => !row.isChecked)
      .map((row) => (row.quantity ? `- ${row.name}: ${row.quantity}` : `- ${row.name}`));
  const sections = [['*Lista de compras*', ...lines(toBuy)]];
  if (lines(pantry).length > 0) sections.push(['*Conferir se tem em casa*', ...lines(pantry)]);
  return sections.map((section) => section.join('\n')).join('\n\n');
}

function useShoppingRows() {
  const { shoppingList, manualItems, isChecked, toggleIngredient, toggleManualItem, removeManualItem } =
    useChef();

  const toRow = ({ key, name, quantity, recipeNames }: (typeof shoppingList.toBuy)[number]): Row => ({
    id: key,
    name,
    quantity,
    detail: recipeNames.length > 1 ? `Para ${recipeNames.length} receitas` : recipeNames[0],
    isChecked: isChecked(key),
    onToggle: () => toggleIngredient(key),
  });

  const manualRows = manualItems.map(
    (item): Row => ({
      ...item,
      isChecked: item.checked,
      onToggle: () => toggleManualItem(item.id),
      onRemove: () => removeManualItem(item.id),
    }),
  );

  return {
    toBuy: [...shoppingList.toBuy.map(toRow), ...manualRows],
    pantry: shoppingList.pantry.map((item): Row => ({ ...toRow(item), detail: undefined })),
  };
}

export function ShoppingListScreen() {
  const { shoppingList, plannedCount, setTab, clearPurchased, showToast, showError } = useChef();
  const { toBuy, pantry } = useShoppingRows();

  const left = toBuy.filter((row) => !row.isChecked).length;
  const hasPurchased = [...toBuy, ...pantry].some((row) => row.isChecked);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(toText(toBuy, pantry));
      showToast('Lista copiada. É só colar no WhatsApp.');
    } catch {
      showError('Seu navegador não deixou copiar a lista.');
    }
  }

  return (
    <>
      <PageHeader
        title="Lista de compras"
        description={left > 0 ? `${pluralize(left, 'item', 'itens')} para comprar.` : 'Nada pendente.'}
      >
        {left > 0 && (
          <Button variant="secondary" onClick={handleCopy}>
            <Copy className="size-5" aria-hidden />
            Copiar lista
          </Button>
        )}
        {hasPurchased && (
          <Button variant="quiet" onClick={clearPurchased}>
            Tirar os comprados
          </Button>
        )}
      </PageHeader>

      <div className="grid items-start gap-x-14 gap-y-12 lg:grid-cols-[1fr_22rem]">
        <section aria-label="Para comprar">
          {plannedCount === 0 && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gelo p-5">
              <p className="max-w-prose">
                Os ingredientes das receitas entram aqui quando você monta o cardápio.
              </p>
              <Button onClick={() => setTab('mealplan')}>Montar cardápio</Button>
            </div>
          )}
          {toBuy.length > 0 && (
            <ul className="border-t border-petroleo/12">
              {toBuy.map((row) => (
                <ShoppingRow key={row.id} {...row} />
              ))}
            </ul>
          )}
          <AddItemForm />
        </section>

        <div className="space-y-10">
          {pantry.length > 0 && (
            <section>
              <h2 className="text-2xl">Confira na despensa</h2>
              <ul className="mt-2">
                {pantry.map((row) => (
                  <ShoppingRow key={row.id} {...row} />
                ))}
              </ul>
            </section>
          )}
          {shoppingList.owned.length > 0 && (
            <section>
              <h2 className="text-2xl">Você já tem</h2>
              <ul className="mt-2">
                {shoppingList.owned.map((item) => (
                  <li key={item.key} className="flex justify-between gap-4 border-b border-petroleo/12 py-3">
                    {item.name}
                    <span className="text-right text-fumaca">{item.quantity}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
