import { useState, useEffect } from 'react';
import { Users, Clock, ChefHat, Save, Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { RecipeDisplayProps, Ingredient } from '@/types/recipe';
import { saveRecipe, formatIngredient, updateCheckedIngredients, getCheckedIngredients } from '@/utils/recipeUtils';
import NutritionInfo from '@/components/NutritionInfo';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/contexts/AuthContext';

const RecipeDisplay: React.FC<RecipeDisplayProps> = ({ recipe, hideHeader = false }) => {
  const [error, setError] = useState<string | null>(null);
  const [checkedIngredients, setCheckedIngredients] = useState<Set<string>>(new Set());
  const { toast } = useToast();
  const { user } = useAuth();
  const isMobile = useIsMobile();

  // Check if this is a saved recipe (has ingredients as strings) or original recipe (has ingredients as objects)
  const isSavedRecipe = Array.isArray(recipe.ingredients) && typeof recipe.ingredients[0] === 'string';

  // Load checked ingredients from localStorage for saved recipes
  useEffect(() => {
    if (isSavedRecipe) {
      const savedChecked = getCheckedIngredients(recipe.name, user?.id);
      setCheckedIngredients(new Set(savedChecked));
    } else if (recipe.checkedIngredients) {
      setCheckedIngredients(recipe.checkedIngredients);
    }
  }, [recipe.name, isSavedRecipe, recipe.checkedIngredients, user?.id]);

  // Ensure instructions are always strings
  const safeInstructions = recipe.instructions.map(instruction => {
    if (typeof instruction === 'string') {
      return instruction;
    } else if (typeof instruction === 'object' && instruction !== null) {
      // Handle instruction objects with @type and text properties
      const instructionObj = instruction as Record<string, unknown>;
      if ('text' in instructionObj && typeof instructionObj.text === 'string') {
        return instructionObj.text;
      } else if ('name' in instructionObj && typeof instructionObj.name === 'string') {
        return instructionObj.name;
      }
      // Fallback: stringify the object
      return JSON.stringify(instruction);
    }
    return String(instruction);
  });

  const handleSaveRecipe = () => {
    try {
      saveRecipe(recipe, user?.id);
    } catch (error) {
      // No toast
    }
  };

  const handleIngredientClick = (ingredientText: string) => {
    const newChecked = new Set(checkedIngredients);
    if (newChecked.has(ingredientText)) {
      newChecked.delete(ingredientText);
    } else {
      newChecked.add(ingredientText);
    }
    setCheckedIngredients(newChecked);

    // Update localStorage for saved recipes
    if (isSavedRecipe) {
      updateCheckedIngredients(recipe.name, Array.from(newChecked), user?.id);
    }
  };

  const renderIngredient = (ingredient: Ingredient | string, index: number) => {
    try {
      let ingredientText: string;
      
      if (isSavedRecipe) {
        // Display saved recipe ingredients (strings) - already in correct format
        ingredientText = ingredient as string;
      } else {
        // Display original recipe ingredients (objects) - show exactly as parsed
        ingredientText = formatIngredient(ingredient as Ingredient);
      }

      const isChecked = checkedIngredients.has(ingredientText);

      return (
        <div 
          key={index} 
                          className={`p-2 bg-muted rounded-lg cursor-pointer transition-all hover:bg-accent ${
            isChecked ? 'line-through text-gray-500' : ''
          }`}
          onClick={() => handleIngredientClick(ingredientText)}
        >
          <span className="font-normal text-sm">{ingredientText}</span>
        </div>
      );
    } catch (error) {
      return (
                    <div key={index} className="p-2 bg-muted rounded-lg">
          <span className="font-normal text-sm text-custom-red">Error rendering ingredient</span>
        </div>
      );
    }
  };

  // Error boundary
  if (error) {
    return (
      <div className="text-center py-8">
        <h3 className="text-lg font-semibold text-custom-red mb-2">Error Displaying Recipe</h3>
        <p className="text-muted-foreground mb-4">{error}</p>
        <Button onClick={() => setError(null)}>Try Again</Button>
      </div>
    );
  }

  try {
    return (
      <div className="space-y-6">
        {/* Recipe Header - Only show if not hidden */}
        {!hideHeader && (
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl mb-2">{recipe.name}</CardTitle>
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {recipe.servings} servings
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      30 mins
                    </div>
                  </div>
                </div>
                {!isSavedRecipe && (
                  <Button variant="secondary" size="icon" className="size-8" onClick={handleSaveRecipe}>
                    <Bookmark className="w-4 h-4 fill-current" />
                  </Button>
                )}
              </div>
            </CardHeader>
          </Card>
        )}

        {isMobile ? (
          <Accordion type="multiple" className="w-full">
            <AccordionItem value="ingredients">
              <AccordionTrigger>
                <span className="flex items-center gap-2"><ChefHat className="w-5 h-5" /> Ingredients</span>
              </AccordionTrigger>
              <AccordionContent>
                <Card className="shadow-none border-none">
                  <CardContent>
                    <div className="space-y-3">
                      {recipe.ingredients.map((ingredient, index) => 
                        renderIngredient(ingredient, index)
                      )}
                    </div>
                  </CardContent>
                </Card>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="instructions">
              <AccordionTrigger>
                Instructions
              </AccordionTrigger>
              <AccordionContent>
                <Card className="shadow-none border-none">
                  <CardContent>
                    <div className="space-y-4">
                      {safeInstructions.map((step, index) => (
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
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        ) : (
          <>
            {/* Ingredients */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ChefHat className="w-5 h-5" />
                  Ingredients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recipe.ingredients.map((ingredient, index) => 
                    renderIngredient(ingredient, index)
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Instructions */}
            <Card>
              <CardHeader>
                <CardTitle>Instructions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {safeInstructions.map((step, index) => (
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
          </>
        )}

        {/* Nutrition Information */}
        <NutritionInfo recipe={recipe} servings={recipe.servings} />

        {/* AI Summary */}
        {recipe.summary && (
          <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950">
            <CardHeader>
              <CardTitle className="text-lg">Health Benefits</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">{recipe.summary}</p>
            </CardContent>
          </Card>
        )}
      </div>
    );
  } catch (error) {
    console.error('Error rendering RecipeDisplay:', error);
    setError('There was an error displaying the recipe. Please try again.');
    return null;
  }
};

export default RecipeDisplay;
