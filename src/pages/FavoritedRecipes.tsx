import { useState, useEffect } from 'react';

import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, Heart, ChefHat, Users, Clock, Grid3X3, List } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SavedRecipe } from '@/types/recipe';
import { getRecipesInFolder, removeRecipeFromFolder, deleteRecipe, addRecipeToFolder } from '@/utils/recipeUtils';
import { getUsedLabels } from '@/utils/labelUtils';
import LabelFilter from '@/components/LabelFilter';
import { calculateNutritionFromIngredients, parseIngredientAmount } from '@/utils/nutritionUtils';
import { RecipeCardGridSkeleton } from '@/components/RecipeCardSkeleton';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/contexts/AuthContext';

const FavoritedRecipes = () => {
  const { user } = useAuth();
  const [favoritedRecipes, setFavoritedRecipes] = useState<SavedRecipe[]>([]);
  const [isGridView, setIsGridView] = useState(true);
  const [selectedLabels, setSelectedLabels] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  useEffect(() => {
    const recipes = getRecipesInFolder('favorite', user?.id);
    console.log('Loaded favorited recipes:', recipes);

    setFavoritedRecipes(recipes);
    setIsLoading(false);
  }, [user?.id]);

  // Listen for changes in saved recipes
  useEffect(() => {
    const handleSavedRecipesChange = (event: CustomEvent) => {
      // Only refresh if the event is for the current user or no user is specified
      if (!event.detail?.userId || event.detail.userId === user?.id) {
        const recipes = getRecipesInFolder('favorite', user?.id);
        setFavoritedRecipes(recipes);
      }
    };

    window.addEventListener('savedRecipesChanged', handleSavedRecipesChange as EventListener);
    return () => {
      window.removeEventListener('savedRecipesChanged', handleSavedRecipesChange as EventListener);
    };
  }, [user?.id]);

  const handleDeleteRecipe = (recipeId: string) => {
    deleteRecipe(recipeId, user?.id);
    setFavoritedRecipes(getRecipesInFolder('favorite', user?.id));
  };

  const handleToggleFavorite = (recipeId: string, isFavorited: boolean) => {
    if (isFavorited) {
      removeRecipeFromFolder(recipeId, 'favorite', user?.id);
    } else {
      addRecipeToFolder(recipeId, 'favorite', user?.id);
    }
    setFavoritedRecipes(getRecipesInFolder('favorite', user?.id));
  };

  const handleLabelToggle = (labelId: string) => {
    setSelectedLabels(prev => 
      prev.includes(labelId) 
        ? prev.filter(id => id !== labelId)
        : [...prev, labelId]
    );
  };

  // Filter recipes based on selected labels
  const filteredRecipes = selectedLabels.length > 0
    ? favoritedRecipes.filter(recipe => 
        recipe.labels.some(label => selectedLabels.includes(label.id))
      )
    : favoritedRecipes;

  if (isLoading) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <Link to="/saved" className="hover:underline text-foreground font-medium">
            Saved Recipes
          </Link>
          <span className="mx-1">&gt;</span>
          <span className="text-foreground font-medium">Favorited Recipes</span>
        </nav>
        
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Favorited Recipes</h1>
        </div>
        <RecipeCardGridSkeleton count={6} />
      </main>
    );
  }

  if (favoritedRecipes.length === 0) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Breadcrumb Navigation */}
        {!isMobile && (
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Link to="/saved" className="hover:underline text-foreground font-medium">
              Saved Recipes
            </Link>
            <span className="mx-1">&gt;</span>
            <span className="text-foreground font-medium">Favorited Recipes</span>
          </nav>
        )}
        
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Favorited Recipes</h1>
          <p className="text-muted-foreground mb-8">You haven't favorited any recipes yet.</p>
          <Link to="/saved">
            <Button>View All Saved Recipes</Button>
          </Link>
        </div>
      </main>
    );
  }

  if (filteredRecipes.length === 0 && selectedLabels.length > 0) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Breadcrumb Navigation */}
        {!isMobile && (
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Link to="/saved" className="hover:underline text-foreground font-medium">
              Saved Recipes
            </Link>
            <span className="mx-1">&gt;</span>
            <span className="text-foreground font-medium">Favorited Recipes</span>
          </nav>
        )}
        
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Favorited Recipes</h1>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Grid3X3 className="w-4 h-4" />
              <Label htmlFor="view-mode" className="text-sm">Grid</Label>
            </div>
            <Switch
              id="view-mode"
              checked={!isGridView}
              onCheckedChange={(checked) => setIsGridView(!checked)}
            />
            <div className="flex items-center space-x-2">
              <List className="w-4 h-4" />
              <Label htmlFor="view-mode" className="text-sm">Table</Label>
            </div>
          </div>
        </div>
        
        <LabelFilter 
          allLabels={getUsedLabels()}
          selectedLabels={selectedLabels}
          onLabelToggle={handleLabelToggle}
        />
        
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">No recipes match the selected filters.</p>
          <Button onClick={() => setSelectedLabels([])}>Clear Filters</Button>
        </div>
      </main>
    );
  }

  function formatIngredientPreview(ingredientText: string): string {
    const { amount, unit, name } = parseIngredientAmount(ingredientText);
    // Do not convert 'to taste' or 'cup' units
    if (unit === 'to taste' || unit === 'cup' || unit === 'cups') {
      return `${amount === 0 ? '' : amount} ${unit} ${name}`.trim();
    }
    // Convert imperial to metric for other units
    const imperialToMetric: Record<string, {unit: string, factor: number}> = {
      'oz': { unit: 'g', factor: 28.35 },
      'lb': { unit: 'g', factor: 453.6 },
      'tsp': { unit: 'ml', factor: 5 },
      'tbsp': { unit: 'ml', factor: 15 },
      'pint': { unit: 'ml', factor: 473 },
      'quart': { unit: 'ml', factor: 946 },
      'gallon': { unit: 'l', factor: 3.785 },
    };
    if (unit in imperialToMetric) {
      const metric = imperialToMetric[unit];
      const metricAmount = Math.round(amount * metric.factor * 10) / 10;
      return `${metricAmount} ${metric.unit} ${name}`.trim();
    }
    // Default: show as is
    return `${amount === 0 ? '' : amount} ${unit} ${name}`.trim();
  }

  const GridView = () => (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {filteredRecipes.map((recipe) => (
        <Card key={recipe.id} className="hover:shadow-lg transition-shadow flex flex-col">
          <CardHeader className="flex-shrink-0">
            {isMobile ? (
              <div className="flex flex-col gap-2">
                <div className="flex justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteRecipe(recipe.id)}
                    className="text-custom-red hover:text-custom-red/80 min-w-[44px] min-h-[44px] p-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleToggleFavorite(recipe.id, true)}
                    className="text-custom-red"
                  >
                    <Heart className="w-4 h-4" />
                  </Button>
                </div>
                <CardTitle className="text-base leading-tight max-h-[2.5em] overflow-hidden break-words" style={{ WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical' }}>
                  <Link to={`/recipe/${recipe.id}`}>{recipe.title}</Link>
                </CardTitle>
              </div>
            ) : (
              <div className="flex justify-between items-start gap-2">
                <CardTitle className="text-lg overflow-hidden" style={{
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  textOverflow: 'ellipsis'
                }}>
                  <Link to={`/recipe/${recipe.id}`}>{recipe.title}</Link>
                </CardTitle>
                <div className="flex gap-1 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteRecipe(recipe.id)}
                    className="text-custom-red hover:text-custom-red/80"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleToggleFavorite(recipe.id, true)}
                    className="text-custom-red"
                  >
                    <Heart className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
            <div className="flex gap-2 flex-wrap">
              <Badge variant="secondary">{recipe.servings} servings</Badge>
              <Badge variant="secondary">
                {(() => {
                  const nutrition = calculateNutritionFromIngredients(recipe.ingredients);
                  return Math.round(nutrition.calories / recipe.servings);
                })()} cal/serving
              </Badge>
            </div>
            {recipe.ingredients && recipe.ingredients.length > 0 && (
              <div className="mt-2 text-xs text-muted-foreground">
                {recipe.ingredients.slice(0, 4).map((ingredient, idx) => (
                  <div key={idx}>{formatIngredientPreview(ingredient)}</div>
                ))}
                {recipe.ingredients.length > 4 && (
                  <div>...and {recipe.ingredients.length - 4} more</div>
                )}
              </div>
            )}
            {recipe.labels.length > 0 && (
              <div className="flex gap-1 flex-wrap mt-2">
                {recipe.labels.slice(0, 2).map((label) => (
                  <span
                    key={label.id}
                    className={`px-2 py-1 rounded-full text-xs font-medium border ${label.color}`}
                  >
                    {label.name}
                  </span>
                ))}
                {recipe.labels.length > 2 && (
                  <span className="px-2 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground border">
                    +{recipe.labels.length - 2}
                  </span>
                )}
              </div>
            )}
          </CardHeader>
          <CardContent className="flex flex-col flex-1">
            <div className="flex gap-2 mt-auto pt-4">
              <Link to={`/recipe/${recipe.id}`} className="flex-1">
                <Button className="w-full" size="sm">
                  View Recipe
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const TableView = () => (
    <Card>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Recipe</TableHead>
            <TableHead>Servings</TableHead>
            <TableHead>Calories</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredRecipes.map((recipe) => (
            <TableRow key={recipe.id}>
              <TableCell className="font-medium">
                <Link to={`/recipe/${recipe.id}`} className="hover:underline">
                  {recipe.title}
                </Link>
              </TableCell>
              <TableCell>{recipe.servings}</TableCell>
              <TableCell>{(() => {
                const nutrition = calculateNutritionFromIngredients(recipe.ingredients);
                return Math.round(nutrition.calories / recipe.servings);
              })()} cal/serving</TableCell>
              <TableCell className="text-right">
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteRecipe(recipe.id)}
                    className="text-custom-red hover:text-custom-red/80"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );

  return (
    <main className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Breadcrumb Navigation */}
      {!isMobile && (
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          <Link to="/saved" className="hover:underline text-foreground font-medium">
            Saved Recipes
          </Link>
          <span className="mx-1">&gt;</span>
          <span className="text-foreground font-medium">Favorited Recipes</span>
        </nav>
      )}
      
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Favorited Recipes</h1>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Grid3X3 className="w-4 h-4" />
            <Label htmlFor="view-mode" className="text-sm">Grid</Label>
          </div>
          <Switch
            id="view-mode"
            checked={!isGridView}
            onCheckedChange={(checked) => setIsGridView(!checked)}
          />
          <div className="flex items-center space-x-2">
            <List className="w-4 h-4" />
            <Label htmlFor="view-mode" className="text-sm">Table</Label>
          </div>
        </div>
      </div>
      
      <LabelFilter 
        allLabels={getUsedLabels()}
        selectedLabels={selectedLabels}
        onLabelToggle={handleLabelToggle}
      />
      
      {isGridView ? <GridView /> : <TableView />}
    </main>
  );
};

export default FavoritedRecipes; 