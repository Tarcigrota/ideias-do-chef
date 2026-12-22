import { AuthScreen } from './components/auth/AuthScreen';
import { ImportDialog } from './components/ImportDialog';
import { RecipeDialog } from './components/recipes/RecipeDialog';
import { FavoritesScreen } from './components/screens/FavoritesScreen';
import { HomeScreen } from './components/screens/HomeScreen';
import { MealPlanScreen } from './components/screens/MealPlanScreen';
import { ResultsScreen } from './components/screens/ResultsScreen';
import { ShoppingListScreen } from './components/screens/ShoppingListScreen';
import { Navbar } from './components/ui/Navbar';
import { Toast } from './components/ui/Toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ChefProvider, useChef } from './context/ChefContext';

function Kitchen() {
  const { tab, search, openedRecipe, hasPreLoginData } = useChef();

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-28 sm:px-6 sm:pt-12 md:pb-20">
        {tab === 'home' && (search.view === 'form' ? <HomeScreen /> : <ResultsScreen />)}
        {tab === 'favorites' && <FavoritesScreen />}
        {tab === 'mealplan' && <MealPlanScreen />}
        {tab === 'shopping' && <ShoppingListScreen />}
      </main>
      {openedRecipe && <RecipeDialog recipe={openedRecipe} />}
      {hasPreLoginData && <ImportDialog />}
      <Toast />
    </>
  );
}

function Entrance() {
  const { user, isLoading, isRecoveringPassword } = useAuth();

  if (isLoading) {
    return (
      <p role="status" className="grid min-h-dvh place-items-center font-display text-2xl font-bold">
        Abrindo a cozinha
      </p>
    );
  }
  // O link de recuperação já deixa a pessoa logada, mas ela precisa trocar a senha antes de entrar.
  if (!user || isRecoveringPassword) return <AuthScreen />;

  return (
    <ChefProvider key={user.id} userId={user.id}>
      <Kitchen />
    </ChefProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Entrance />
    </AuthProvider>
  );
}
