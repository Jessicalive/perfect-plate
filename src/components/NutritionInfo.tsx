import { TrendingUp, Activity, Zap, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Recipe, Ingredient } from '@/types/recipe';
import { calculateNutritionFromIngredients, NutritionData } from '@/utils/nutritionUtils';

interface NutritionInfoProps {
  recipe: Recipe;
  servings?: number;
}

const NutritionInfo = ({ recipe, servings = 1 }: NutritionInfoProps) => {
  // Calculate nutrition from ingredients instead of using recipe.nutrition
  const calculateNutrition = (): NutritionData => {
    // Convert ingredients to strings for calculation
    const ingredientStrings = recipe.ingredients.map(ingredient => {
      if (typeof ingredient === 'string') {
        return ingredient;
      } else if (typeof ingredient === 'object' && ingredient !== null && 'text' in ingredient) {
        // Handle legacy or external ingredient objects with a 'text' property
        return (ingredient as { text: string }).text;
      } else {
        const ingredientObj = ingredient as Ingredient;
        if (ingredientObj.amount && ingredientObj.unit && ingredientObj.name) {
          return `${ingredientObj.amount} ${ingredientObj.unit} ${ingredientObj.name}`;
        } else if (ingredientObj.name) {
          return ingredientObj.name;
        }
        return String(ingredient);
      }
    });
    
    return calculateNutritionFromIngredients(ingredientStrings);
  };
  
  const nutrition = calculateNutrition();
  
  // Calculate nutrition per serving
  const perServingNutrition = {
    calories: Math.round(nutrition.calories / servings),
    protein: Math.round((nutrition.protein / servings) * 10) / 10,
    carbs: Math.round((nutrition.carbs / servings) * 10) / 10,
    fat: Math.round((nutrition.fat / servings) * 10) / 10,
    fiber: Math.round((nutrition.fiber / servings) * 10) / 10,
    sodium: Math.round(nutrition.sodium / servings)
  };
  
  // Calculate total macros per serving
  const totalMacros = perServingNutrition.protein + perServingNutrition.carbs + perServingNutrition.fat;
  const macros = [
    { name: 'Protein', value: perServingNutrition.protein, color: 'bg-blue-500', unit: 'g' },
    { name: 'Carbs', value: perServingNutrition.carbs, color: 'bg-green-500', unit: 'g' },
    { name: 'Fat', value: perServingNutrition.fat, color: 'bg-orange-500', unit: 'g' },
  ];

  const micronutrients = [
    { name: 'Fiber', value: perServingNutrition.fiber, daily: 25, unit: 'g', icon: Activity },
    { name: 'Sodium', value: perServingNutrition.sodium, daily: 2300, unit: 'mg', icon: Shield },
  ];

  return (
    <div className="space-y-6">
      {/* Calories */}
      <Card className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100">
                Calories per serving
              </p>
              <p className="text-3xl font-bold">{perServingNutrition.calories}</p>
            </div>
            <Zap className="w-12 h-12 text-purple-200" />
          </div>
        </CardContent>
      </Card>

      {/* Macronutrients */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Macronutrients (per serving)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {macros.map((macro) => {
              const percent = totalMacros > 0 ? (macro.value / totalMacros) * 100 : 0;
              return (
                <div key={macro.name} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{macro.name}</span>
                    <Badge variant="secondary">
                      {macro.value}{macro.unit}
                    </Badge>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`${macro.color} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <div className="text-xs text-gray-500 text-right">{percent.toFixed(0)}%</div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Micronutrients */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Key Micronutrients (per serving)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {micronutrients.map((nutrient) => {
              const percentage = Math.min((nutrient.value / nutrient.daily) * 100, 100);
              const Icon = nutrient.icon;
              
              return (
                <div key={nutrient.name} className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                  <Icon className="w-8 h-8 text-muted-foreground" />
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium">{nutrient.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {nutrient.value}{nutrient.unit}
                      </span>
                    </div>
                    <Progress value={percentage} className="h-2" />
                    <p className="text-xs text-gray-500 mt-1">
                      {percentage.toFixed(0)}% of daily value
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Nutrition Summary */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950">
        <CardHeader>
          <CardTitle>Nutritional Highlights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-card rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {((perServingNutrition.protein * 4 + perServingNutrition.carbs * 4 + perServingNutrition.fat * 9) / perServingNutrition.calories * 100).toFixed(0)}%
              </div>
              <p className="text-sm text-muted-foreground">Macro Balance</p>
            </div>
            <div className="text-center p-4 bg-card rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {perServingNutrition.fiber}g
              </div>
              <p className="text-sm text-muted-foreground">Fiber Content</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NutritionInfo;
