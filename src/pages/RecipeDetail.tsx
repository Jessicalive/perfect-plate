import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Heart, ChefHat, Users, Clock, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import NutritionInfo from '@/components/NutritionInfo';
import { RecipeDetailSkeleton } from '@/components/RecipeDetailSkeleton';
import { Recipe, SavedRecipe, RecipeFolder } from '@/types/recipe';
import { getAllRecipes, addRecipeToFolder, removeRecipeFromFolder, getFolderForRecipe, getAllFolders } from '@/utils/recipeUtils';
import { useToast } from '@/hooks/use-toast';

const RecipeDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [savedRecipe, setSavedRecipe] = useState<SavedRecipe | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [recipeFolder, setRecipeFolder] = useState<RecipeFolder | null>(null);
  const [isFavorited, setIsFavorited] = useState(false);

  useEffect(() => {
    if (id) {
      const recipe = getAllRecipes().find(r => r.id === id);
      setSavedRecipe(recipe || null);
      
      // Get the folder that contains this recipe
      const folder = getFolderForRecipe(id);
      setRecipeFolder(folder);
      
      // Check if recipe is in favorites folder
      const favoriteFolder = getAllFolders().find(f => f.id === 'favorite');
      const isInFavorites = favoriteFolder?.recipeIds.includes(id) || false;
      setIsFavorited(isInFavorites);
      
      console.log('RecipeDetail - Recipe ID:', id);
      console.log('RecipeDetail - Is in favorites:', isInFavorites);
      console.log('RecipeDetail - Favorite folder recipe IDs:', favoriteFolder?.recipeIds);
      
      setIsLoading(false);
    }
  }, [id]);

  // Listen for changes in saved recipes to update favorite status
  useEffect(() => {
    const handleSavedRecipesChange = () => {
      if (id) {
        const favoriteFolder = getAllFolders().find(f => f.id === 'favorite');
        const isInFavorites = favoriteFolder?.recipeIds.includes(id) || false;
        setIsFavorited(isInFavorites);
        console.log('RecipeDetail - Updated favorite status:', isInFavorites);
      }
    };
    
    window.addEventListener('savedRecipesChanged', handleSavedRecipesChange);
    return () => {
      window.removeEventListener('savedRecipesChanged', handleSavedRecipesChange);
    };
  }, [id]);

  if (isLoading) {
    return <RecipeDetailSkeleton />;
  }

  if (!id) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Invalid Recipe ID</h1>
          <p className="text-gray-600 mb-4">The recipe ID is missing.</p>
          <Button onClick={() => navigate('/saved')}>
            Back to Saved Recipes
          </Button>
        </div>
      </main>
    );
  }

  if (!savedRecipe) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Recipe Not Found</h1>
          <p className="text-gray-600 mb-4">The recipe you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/saved')}>
            Back to Saved Recipes
          </Button>
        </div>
      </main>
    );
  }

  const handleToggleFavorite = () => {
    try {
      if (isFavorited) {
        removeRecipeFromFolder(savedRecipe!.id, 'favorite');
        setIsFavorited(false);
      } else {
        addRecipeToFolder(savedRecipe!.id, 'favorite');
        setIsFavorited(true);
      }
    } catch (error) {
      // No toast
    }
  };

  // Convert saved recipe format to the format expected by components
  const displayRecipe: Recipe = {
    name: savedRecipe.title,
    ingredients: savedRecipe.ingredients, // Use the saved ingredients (strings)
    instructions: savedRecipe.instructions,
    nutrition: savedRecipe.nutrition, // This will be ignored by NutritionInfo now
    servings: savedRecipe.servings,
    summary: savedRecipe.originalRecipe?.summary
  };

  return (
    <main className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Breadcrumb Navigation */}
      <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        <Link to="/saved" className="hover:underline text-foreground font-medium">
          Saved Recipes
        </Link>
        
        {recipeFolder && (
          <>
            <span className="mx-1">&gt;</span>
            <Link to={`/saved?folder=${recipeFolder.id}`} className="hover:underline text-foreground font-medium">
              {recipeFolder.name}
            </Link>
            <span className="mx-1">&gt;</span>
            <span className="text-foreground font-medium">{savedRecipe?.title}</span>
          </>
        )}
        
        {!recipeFolder && (
          <>
            <span className="mx-1">&gt;</span>
            <span className="text-foreground font-medium">{savedRecipe?.title}</span>
          </>
        )}
      </nav>

      <div className="mb-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold">{savedRecipe?.title}</h1>
        </div>
        
        <Button
          variant="ghost"
          onClick={handleToggleFavorite}
          className={`flex items-center gap-2 ${isFavorited ? 'text-custom-red hover:text-custom-red/80' : 'text-gray-400 hover:text-custom-red/80'}`}
        >
          <Heart className={`w-5 h-5 ${isFavorited ? 'fill-current' : ''}`} />
          {isFavorited ? 'Remove from Favorites' : 'Add to Favorites'}
        </Button>
      </div>
      
      {/* Recipe Info */}
      <div className="mb-6">
        <div className="flex gap-4 text-sm text-gray-600 mb-3">
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            {savedRecipe.servings} servings
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            30 mins
          </div>
        </div>
        {savedRecipe.labels && savedRecipe.labels.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            {savedRecipe.labels.map((label) => (
              <span
                key={label.id}
                className={`px-3 py-1 rounded-full text-sm font-medium border ${label.color}`}
              >
                {label.name}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Ingredients */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ChefHat className="w-5 h-5" />
            Ingredients
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {savedRecipe.ingredients.map((ingredient, index) => (
              <div key={index} className="p-2 bg-muted rounded-lg">
                <span className="font-normal text-sm">{ingredient}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Instructions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {savedRecipe.instructions.map((step, index) => (
              <div key={index} className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-semibold text-sm">
                  {index + 1}
                </div>
                <p className="pt-1">{step}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Nutrition Information */}
      <NutritionInfo recipe={displayRecipe} servings={savedRecipe.servings} />

      {/* AI Summary */}
      {savedRecipe.originalRecipe?.summary && (
        <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950">
          <CardHeader>
            <CardTitle className="text-lg">Health Benefits</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">{savedRecipe.originalRecipe.summary}</p>
          </CardContent>
        </Card>
      )}
    </main>
  );
};

export default RecipeDetail; 