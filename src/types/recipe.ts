import { RecipeLabel } from '@/utils/labelUtils';

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  imperial: string;
}

export interface Nutrition {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sodium: number;
}

export interface Recipe {
  name: string;
  servings: number;
  ingredients: Ingredient[] | string[];
  instructions: string[];
  nutrition: Nutrition;
  summary?: string;
  checkedIngredients?: Set<string>;
}

export interface SavedRecipe {
  id: string;
  title: string;
  ingredients: string[];
  instructions: string[];
  nutrition: Nutrition;
  servings: number;
  savedAt: string;
  favorited?: boolean;
  originalRecipe?: Recipe;
  checkedIngredients?: string[];
  labels: RecipeLabel[];
}

export interface RecipeDisplayProps {
  recipe: Recipe;
  hideHeader?: boolean;
}

export interface RecipeUploadProps {
  onRecipeParsed: (recipe: Recipe) => void;
  onError: (error: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export interface RecipeFolder {
  id: string;
  name: string;
  icon: "heart" | "folder" | "utensils" | "cookie" | "book-open" | "pizza";
  recipeIds: string[];
  createdAt: string;
  createdByUser: boolean;
}

export interface SavedRecipesData {
  folders: RecipeFolder[];
  recipes: SavedRecipe[];
} 