import { X } from 'lucide-react';

interface FridgeProps {
  ingredients: string[];
  /** Sem esta função a geladeira é só ilustração. */
  onRemove?: (name: string) => void;
  className?: string;
}

const LABEL_STYLE =
  'mb-1 flex h-11 max-w-full animate-guardar items-center gap-2 rounded-t-md rounded-b-xs bg-white px-3 font-semibold shadow-[0_2px_0] shadow-petroleo/15';

export function Fridge({ ingredients, onRemove, className = '' }: FridgeProps) {
  return (
    <div className={`rounded-[2rem] bg-esmalte p-4 ${className}`}>
      <div className="mb-3 hidden h-14 items-center lg:flex rounded-t-2xl rounded-b-md bg-white/30 px-5">
        <span className="h-3 w-20 rounded-full bg-petroleo" aria-hidden />
      </div>

      <div className="overflow-hidden rounded-t-md rounded-b-2xl bg-gelo px-3 max-lg:rounded-t-2xl">
        <ul className="prateleiras -mb-1 flex min-h-32 flex-wrap content-start gap-x-2 lg:min-h-80">
          {ingredients.map((name) => (
            <li key={name} className="flex h-16 max-w-full items-end">
              {onRemove ? (
                <button
                  type="button"
                  onClick={() => onRemove(name)}
                  aria-label={`Tirar ${name}`}
                  className={`${LABEL_STYLE} hover:bg-gema`}
                >
                  <span className="truncate">{name}</span>
                  <X className="size-4 shrink-0 text-fumaca" aria-hidden />
                </button>
              ) : (
                <span className={LABEL_STYLE}>{name}</span>
              )}
            </li>
          ))}
          {ingredients.length === 0 && (
            <li className="flex h-32 items-end pb-4 text-fumaca">Vazia por enquanto.</li>
          )}
        </ul>
      </div>
    </div>
  );
}
