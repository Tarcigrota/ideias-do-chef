/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ChefProvider, useChef } from './context/ChefContext';
import { Navbar } from './components/ui/Navbar';
import { Toast } from './components/ui/Toast';
import { RecipeDetailModal } from './components/recipes/RecipeDetailModal';
import { HomeScreen } from './components/screens/HomeScreen';
import { ResultsScreen } from './components/screens/ResultsScreen';
import { FavoritesScreen } from './components/screens/FavoritesScreen';
import { MealPlanScreen } from './components/screens/MealPlanScreen';
import { ShoppingListScreen } from './components/screens/ShoppingListScreen';
import { AuthScreen } from './components/auth/AuthScreen';
import { MigrationModal } from './components/auth/MigrationModal';
import { ChefHat, CookingPot, Sparkles } from 'lucide-react';

const MainContent: React.FC = () => {
  const { activeTab, setActiveTab, hasGenerated, generatedRecipes } = useChef();

  const handleHomeClick = () => {
    if (hasGenerated && generatedRecipes.length > 0) {
      setActiveTab('results');
    } else {
      setActiveTab('home');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#faf7f2] text-stone-900 selection:bg-amber-200 selection:text-amber-950 font-sans">
      {/* Navigation with Logout option */}
      <Navbar />

      {/* Main Content View Container */}
      <main className="flex-1 pb-24 md:pb-16">
        {activeTab === 'home' && (hasGenerated && generatedRecipes.length > 0 ? <ResultsScreen /> : <HomeScreen />)}
        {activeTab === 'results' && <ResultsScreen />}
        {activeTab === 'favorites' && <FavoritesScreen />}
        {activeTab === 'mealplan' && <MealPlanScreen />}
        {activeTab === 'shopping' && <ShoppingListScreen />}
      </main>

      {/* Detail Modal */}
      <RecipeDetailModal />

      {/* Migration Modal for Local Data to Supabase */}
      <MigrationModal />

      {/* Toast Feedback */}
      <Toast />

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-stone-200/80 bg-white/50 text-stone-500 text-xs py-8 px-4 text-center hidden md:block">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-amber-800 text-white flex items-center justify-center">
              <ChefHat className="w-3.5 h-3.5" />
            </div>
            <span className="font-serif font-bold text-stone-800 text-sm">Ideias do Chef</span>
            <span>—</span>
            <span>Você diz o que tem. O Chef mostra o que dá para fazer.</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={handleHomeClick}
              className="hover:text-stone-900 transition-colors cursor-pointer"
            >
              Início
            </button>
            <span>·</span>
            <button
              onClick={() => setActiveTab('favorites')}
              className="hover:text-stone-900 transition-colors cursor-pointer"
            >
              Favoritos
            </button>
            <span>·</span>
            <button
              onClick={() => setActiveTab('mealplan')}
              className="hover:text-stone-900 transition-colors cursor-pointer"
            >
              Cardápio
            </button>
            <span>·</span>
            <button
              onClick={() => setActiveTab('shopping')}
              className="hover:text-stone-900 transition-colors cursor-pointer"
            >
              Lista de Compras
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

const AppRouter: React.FC = () => {
  const { user, isLoadingAuth } = useAuth();

  // Loading state while checking Supabase session
  if (isLoadingAuth) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#faf7f2] text-stone-900 px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-800 text-white flex items-center justify-center shadow-lg shadow-amber-900/15 mb-4 animate-bounce">
          <CookingPot className="w-8 h-8 stroke-[1.8]" />
        </div>
        <h2 className="font-serif text-xl font-bold text-stone-900">
          Carregando suas receitas...
        </h2>
        <p className="text-xs text-stone-500 mt-1">
          Preparando sua cozinha no Ideias do Chef.
        </p>
      </div>
    );
  }

  // If unauthenticated: display Auth Screen (Login / Cadastro / Recuperação)
  if (!user) {
    return <AuthScreen />;
  }

  // If authenticated: render full application
  return (
    <ChefProvider>
      <MainContent />
    </ChefProvider>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppRouter />
    </AuthProvider>
  );
}
