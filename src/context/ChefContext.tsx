import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useRecipeSearch } from '../hooks/useRecipeSearch';
import { useToast } from '../hooks/useToast';
import { useUserData } from '../hooks/useUserData';
import type { Recipe, Tab } from '../types';

function useChefState(userId: string) {
  const { toast, showToast, showError } = useToast();
  const userData = useUserData(userId, { showToast, showError });
  const search = useRecipeSearch();
  const [tab, setTab] = useState<Tab>('home');
  const [openedRecipe, setOpenedRecipe] = useState<Recipe | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [tab]);

  return {
    ...userData,
    search,
    tab,
    setTab,
    openedRecipe,
    openRecipe: setOpenedRecipe,
    closeRecipe: () => setOpenedRecipe(null),
    toast,
    showToast,
    showError,
  };
}

const ChefContext = createContext<ReturnType<typeof useChefState> | null>(null);

export function ChefProvider({ userId, children }: { userId: string; children: ReactNode }) {
  return <ChefContext.Provider value={useChefState(userId)}>{children}</ChefContext.Provider>;
}

export function useChef() {
  const context = useContext(ChefContext);
  if (!context) throw new Error('useChef precisa estar dentro de ChefProvider.');
  return context;
}
