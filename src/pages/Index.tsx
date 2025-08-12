import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Heart, Clock, Users, Zap, Bookmark } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import RecipeUpload from '@/components/RecipeUpload';
import RecipeDisplay from '@/components/RecipeDisplay';
import { RecipeDisplaySkeleton } from '@/components/RecipeDisplaySkeleton';
import { Recipe } from '@/types/recipe';
import { saveRecipe, isRecipeSaved } from '@/utils/recipeUtils';
import { useAuth } from '@/contexts/AuthContext';

// Error boundary for RecipeUpload component
class RecipeUploadErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error in RecipeUpload component:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 border border-custom-red/20 bg-custom-red/5 rounded-lg">
          <h3 className="text-lg font-semibold text-custom-red mb-2">
            Error in Recipe Addition
          </h3>
          <p className="text-muted-foreground mb-4">
            {this.state.error?.message || 'An error occurred while adding the recipe'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const Index = () => {
  const { user } = useAuth();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const { toast } = useToast();

  const handleRecipeAnalyzed = useCallback((parsedRecipe: Recipe) => {
    try {
      // Validate the recipe structure
      if (!parsedRecipe || !parsedRecipe.name || !parsedRecipe.ingredients || !parsedRecipe.instructions) {
        return;
      }

      setRecipe(parsedRecipe);
      setIsSaved(isRecipeSaved(parsedRecipe.name, user?.id));
    }
    catch (error) {
      // No toast
    }
  }, [user?.id]);

  const handleLoadingChange = useCallback((loading: boolean) => {
    setIsLoading(loading);
  }, []);

  const handleError = useCallback((error: string) => {
    // No toast
  }, []);

  const handleSaveRecipe = useCallback(() => {
    if (!recipe) return;

    try {
      // Include checked ingredients when saving
      const recipeWithChecked = {
        ...recipe,
        checkedIngredients: new Set<string>() // Start with empty set for new recipes
      };
      saveRecipe(recipeWithChecked, user?.id);
      setIsSaved(true);
    }
    catch (error) {
      // No toast
    }
  }, [recipe, user?.id]);

  // Listen for changes in saved recipes
  useEffect(() => {
    const handleSavedRecipesChange = (event: CustomEvent) => {
      // Only refresh if the event is for the current user or no user is specified
      if (!event.detail?.userId || event.detail.userId === user?.id) {
        if (recipe) {
          setIsSaved(isRecipeSaved(recipe.name, user?.id));
        }
      }
    };

    window.addEventListener('savedRecipesChanged', handleSavedRecipesChange as EventListener);
    return () => {
      window.removeEventListener('savedRecipesChanged', handleSavedRecipesChange as EventListener);
    };
  }, [recipe, user?.id]);



  return (
    <main className="container mx-auto px-4 py-8 max-w-6xl">
      {/* URL Input Section */}
      <div className="mb-16">
        <RecipeUploadErrorBoundary>
          <RecipeUpload 
            onRecipeAnalyzed={handleRecipeAnalyzed} 
            onLoadingChange={handleLoadingChange}
          />
        </RecipeUploadErrorBoundary>
      </div>

      {/* Supported Recipe Sites Grid */}
      {!recipe && (
        <div className="mt-12">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-8 justify-items-center">
            {/* Allrecipes */}
            <a
              href="https://www.allrecipes.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center hover:scale-105 transition-transform"
              tabIndex={0}
              aria-label="Allrecipes"
            >
              <div className="w-20 h-20 rounded-full bg-white shadow flex items-center justify-center overflow-hidden mb-2 border-2 border-orange-500">
                <img src="/allrecipes-logo-alt.png" alt="Allrecipes" className="object-contain w-16 h-16" width={64} height={64} loading="lazy" srcSet="/allrecipes-logo-alt.png 1x, /allrecipes-logo-alt.png 2x" sizes="(max-width: 640px) 48px, 64px" />
              </div>
              <span className="text-sm font-medium mt-1">Allrecipes</span>
            </a>
            {/* Food Network */}
            <a
              href="https://www.foodnetwork.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center hover:scale-105 transition-transform"
              tabIndex={0}
              aria-label="Food Network"
            >
              <div className="w-20 h-20 rounded-full bg-white shadow flex items-center justify-center overflow-hidden mb-2 border-2 border-red-600">
                <img src="/foodnetwork-logo.png" alt="Food Network" className="object-contain w-16 h-16" width={64} height={64} loading="lazy" srcSet="/foodnetwork-logo.png 1x, /foodnetwork-logo.png 2x" sizes="(max-width: 640px) 48px, 64px" />
              </div>
              <span className="text-sm font-medium mt-1">Food Network</span>
            </a>
            {/* Epicurious */}
            <a
              href="https://www.epicurious.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center hover:scale-105 transition-transform"
              tabIndex={0}
              aria-label="Epicurious"
            >
              <div className="w-20 h-20 rounded-full bg-white shadow flex items-center justify-center overflow-hidden mb-2 border-2 border-pink-600">
                <img src="/epicurious-logo.png" alt="Epicurious" className="object-contain w-16 h-16" width={64} height={64} loading="lazy" srcSet="/epicurious-logo.png 1x, /epicurious-logo.png 2x" sizes="(max-width: 640px) 48px, 64px" />
              </div>
              <span className="text-sm font-medium mt-1">Epicurious</span>
            </a>
            {/* Lekker & Simpel */}
            <a
              href="https://www.lekkerensimpel.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center hover:scale-105 transition-transform"
              tabIndex={0}
              aria-label="Lekker & Simpel"
            >
              <div className="w-20 h-20 rounded-full bg-white shadow flex items-center justify-center overflow-hidden mb-2 border-2 border-green-600">
                <img src="/lekkerensimpel-logo.png" alt="Lekker & Simpel" className="object-contain w-16 h-16" width={64} height={64} loading="lazy" srcSet="/lekkerensimpel-logo.png 1x, /lekkerensimpel-logo.png 2x" sizes="(max-width: 640px) 48px, 64px" />
              </div>
              <span className="text-sm font-medium mt-1">Lekker & Simpel</span>
            </a>
            {/* Dummy sites ... */}
            <div className="flex flex-col items-center opacity-50">
              <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mb-2 border-2 border-gray-300">
                <span className="text-2xl font-bold text-gray-400">FN</span>
              </div>
              <span className="text-sm font-medium mt-1">Food Network</span>
            </div>
            <div className="flex flex-col items-center opacity-50">
              <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center mb-2 border-2 border-gray-300">
                <span className="text-2xl font-bold text-gray-400">BA</span>
              </div>
              <span className="text-sm font-medium mt-1">Bon Appétit</span>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-8 w-8 rounded" />
          </div>
          <RecipeDisplaySkeleton />
        </div>
      )}

      {/* Recipe Display */}
      {recipe && !isLoading && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">{recipe.name}</h2>
            <Button 
              variant="secondary" 
              size="icon" 
              className="size-8" 
              onClick={handleSaveRecipe}
            >
              <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
            </Button>
          </div>
          <RecipeDisplay recipe={recipe} hideHeader={true} />
        </div>
      )}
    </main>
  );
};

export default Index;
