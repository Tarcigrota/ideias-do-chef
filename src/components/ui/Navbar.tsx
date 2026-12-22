import { CalendarDays, Heart, Refrigerator, ShoppingBasket, type LucideIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useChef } from '../../context/ChefContext';
import type { Tab } from '../../types';

interface NavItem {
  tab: Tab;
  label: string;
  icon: LucideIcon;
  count?: number;
}

function useNavItems(): NavItem[] {
  const { favoriteRecipes, plannedCount, shoppingList, manualItems, isChecked } = useChef();
  const ingredientsLeft = shoppingList.toBuy.filter((item) => !isChecked(item.key)).length;
  const manualLeft = manualItems.filter((item) => !item.checked).length;

  return [
    { tab: 'home', label: 'Ideias', icon: Refrigerator },
    { tab: 'favorites', label: 'Favoritos', icon: Heart, count: favoriteRecipes.length },
    { tab: 'mealplan', label: 'Cardápio', icon: CalendarDays, count: plannedCount },
    { tab: 'shopping', label: 'Compras', icon: ShoppingBasket, count: ingredientsLeft + manualLeft },
  ];
}

function Count({ value }: { value?: number }) {
  if (!value) return null;
  return (
    <span className="min-w-5 rounded-full bg-gema px-1.5 text-center text-xs leading-5 font-bold text-petroleo tabular-nums">
      {value}
    </span>
  );
}

export function Navbar() {
  const { tab, setTab } = useChef();
  const { userName, signOut } = useAuth();
  const items = useNavItems();

  return (
    <>
      <header className="border-b border-petroleo/10 bg-louca">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setTab('home')}
            className="mr-auto font-display text-2xl font-extrabold whitespace-nowrap"
          >
            Ideias do Chef
          </button>

          <nav aria-label="Principal" className="hidden h-full gap-1 md:flex">
            {items.map((item) => (
              <button
                key={item.tab}
                type="button"
                aria-current={tab === item.tab ? 'page' : undefined}
                onClick={() => setTab(item.tab)}
                className="flex items-center gap-2 border-b-4 border-transparent px-3 pt-1 font-medium text-fumaca hover:text-petroleo aria-[current]:border-tomate aria-[current]:text-petroleo"
              >
                {item.label}
                <Count value={item.count} />
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 text-sm">
            <span className="hidden max-w-40 truncate text-fumaca lg:inline">{userName}</span>
            <button type="button" onClick={signOut} className="min-h-11 font-semibold hover:underline">
              Sair
            </button>
          </div>
        </div>
      </header>

      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-petroleo/15 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {items.map(({ icon: Icon, ...item }) => (
          <button
            key={item.tab}
            type="button"
            aria-current={tab === item.tab ? 'page' : undefined}
            onClick={() => setTab(item.tab)}
            className="relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium text-fumaca aria-[current]:font-bold aria-[current]:text-tomate"
          >
            <Icon className="size-6" strokeWidth={tab === item.tab ? 2.4 : 1.8} aria-hidden />
            {item.label}
            <span className="absolute top-1 left-1/2 ml-2">
              <Count value={item.count} />
            </span>
          </button>
        ))}
      </nav>
    </>
  );
}
