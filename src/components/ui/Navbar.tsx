import React, { useMemo } from 'react';
import { useChef } from '../../context/ChefContext';
import { useAuth } from '../../context/AuthContext';
import { ActiveTab } from '../../types';
import { ChefHat, Heart, CalendarDays, ShoppingBag, Sparkles, UtensilsCrossed, LogOut, User } from 'lucide-react';
import { normalizeIngredientName, isItemInUserInput } from '../../utils/shoppingConsolidator';

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    hasGenerated,
    generatedRecipes,
    favoriteIds,
    weeklyPlan,
    currentSearchQuery,
    ingredientsInput,
    manualShoppingItems,
    checkedShoppingKeys,
    clearedShoppingKeys,
  } = useChef();

  const { user, userName, signOut } = useAuth();

  // Navigation handler that preserves the current generated batch when returning to Início
  const handleNavClick = (tabId: ActiveTab) => {
    if (tabId === 'home') {
      if (hasGenerated && generatedRecipes.length > 0) {
        setActiveTab('results');
      } else {
        setActiveTab('home');
      }
    } else {
      setActiveTab(tabId);
    }
  };

  // Calculate badges
  const favoritesCount = favoriteIds.size;
  const mealPlanCount = Object.values(weeklyPlan).filter(
    (dayRecipes) => dayRecipes && dayRecipes.length > 0
  ).length;

  const unboughtCount = useMemo(() => {
    const planned = Object.values(weeklyPlan).flatMap((arr) => arr || []);
    if (planned.length === 0) return 0;

    const userInput = currentSearchQuery || ingredientsInput || '';
    const toBuyKeys = new Set<string>();

    planned.forEach((recipe) => {
      (recipe.additional_ingredients || []).forEach((ing) => {
        if (!ing.name) return;
        if (!isItemInUserInput(ing.name, userInput)) {
          const { key } = normalizeIngredientName(ing.name);
          if (!clearedShoppingKeys.has(key)) {
            toBuyKeys.add(key);
          }
        }
      });

      (recipe.basic_pantry_ingredients || []).forEach((ing) => {
        if (!ing.name) return;
        if (!isItemInUserInput(ing.name, userInput)) {
          const { key } = normalizeIngredientName(ing.name);
          if (!clearedShoppingKeys.has(key)) {
            toBuyKeys.add(key);
          }
        }
      });
    });

    let count = 0;
    toBuyKeys.forEach((key) => {
      if (!checkedShoppingKeys.has(key)) {
        count += 1;
      }
    });

    // Add manual items
    manualShoppingItems.forEach((item) => {
      if (!clearedShoppingKeys.has(item.id) && !checkedShoppingKeys.has(item.id) && !item.checked) {
        count += 1;
      }
    });

    return count;
  }, [weeklyPlan, currentSearchQuery, ingredientsInput, manualShoppingItems, checkedShoppingKeys, clearedShoppingKeys]);

  const navItems: {
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'home', label: 'Início', icon: UtensilsCrossed },
    { id: 'favorites', label: 'Favoritos', icon: Heart, badge: favoritesCount > 0 ? favoritesCount : undefined },
    { id: 'mealplan', label: 'Cardápio', icon: CalendarDays, badge: mealPlanCount > 0 ? mealPlanCount : undefined },
    { id: 'shopping', label: 'Compras', icon: ShoppingBag, badge: unboughtCount > 0 ? unboughtCount : undefined },
  ];

  return (
    <>
      {/* Top Desktop Navigation */}
      <header className="sticky top-0 z-30 bg-[#faf7f2]/95 backdrop-blur-md border-b border-stone-200/80 transition-colors">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between">
          {/* Brand Logo & Title */}
          <button
            onClick={() => handleNavClick('home')}
            className="flex items-center gap-3 group text-left transition-transform active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700/50 rounded-lg p-1 cursor-pointer"
          >
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-700 to-orange-800 flex items-center justify-center text-white shadow-sm shadow-amber-900/10 group-hover:shadow-md transition-all">
              <ChefHat className="w-6 h-6 stroke-[2.2]" />
            </div>
            <div>
              <span className="font-serif text-2xl font-bold tracking-tight text-stone-900 flex items-center gap-1.5">
                Ideias do Chef
              </span>
              <span className="text-xs text-stone-500 tracking-wide block -mt-1 font-sans">
                O que dá para fazer hoje?
              </span>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeTab === item.id || (item.id === 'home' && activeTab === 'results');

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-amber-100/70 text-amber-950 font-semibold'
                      : 'text-stone-600 hover:text-stone-950 hover:bg-stone-200/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-800' : 'text-stone-500'}`} />
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="text-[11px] leading-none px-1.5 py-0.5 rounded-full bg-amber-800 text-white font-semibold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Desktop: User greeting & Logout */}
          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="hidden sm:flex items-center gap-2 text-right">
                  <div className="w-8 h-8 rounded-full bg-amber-800 text-white text-xs font-bold flex items-center justify-center shadow-xs">
                    {userName ? userName.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                  </div>
                  <div className="text-left hidden lg:block">
                    <span className="text-xs font-semibold text-stone-900 block truncate max-w-[130px]">
                      {userName}
                    </span>
                    <span className="text-[10px] text-emerald-700 font-medium block -mt-0.5">
                      ● Conectado
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => signOut()}
                  className="px-3 py-1.5 rounded-xl border border-stone-300 hover:border-rose-300 text-stone-600 hover:text-rose-700 hover:bg-rose-50 text-xs font-semibold transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                  title="Sair da sua conta"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sair</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => handleNavClick('home')}
                className="hidden md:flex items-center gap-2 text-xs font-semibold px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-stone-100 transition-colors shadow-sm"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Explorar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navegação móvel"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#faf7f2]/95 backdrop-blur-lg border-t border-stone-200 shadow-lg px-2 py-1.5 pb-safe"
      >
        <div className="grid grid-cols-4 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              activeTab === item.id || (item.id === 'home' && activeTab === 'results');

            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-xl transition-all relative ${
                  isActive ? 'text-amber-900 font-bold' : 'text-stone-500 hover:text-stone-800'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5] text-amber-800' : 'stroke-[1.8]'}`} />
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="absolute -top-1 -right-2 min-w-[16px] h-4 text-[10px] px-1 rounded-full bg-amber-800 text-white font-bold flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] mt-1">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
