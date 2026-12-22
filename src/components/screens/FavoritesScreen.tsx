import { useChef } from '../../context/ChefContext';
import { RecipeCard } from '../recipes/RecipeCard';
import { Button } from '../ui/Button';
import { EmptyState } from '../ui/EmptyState';
import { PageHeader } from '../ui/PageHeader';

export function FavoritesScreen() {
  const { favoriteRecipes, setTab } = useChef();

  return (
    <>
      <PageHeader title="Favoritos" description="As receitas que você quis guardar." />
      {favoriteRecipes.length === 0 ? (
        <EmptyState
          title="Nenhuma receita guardada ainda"
          text="Toque no coração de uma receita e ela aparece aqui, em qualquer aparelho em que você entrar."
        >
          <Button onClick={() => setTab('home')}>Procurar receitas</Button>
        </EmptyState>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {favoriteRecipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} />
          ))}
        </div>
      )}
    </>
  );
}
