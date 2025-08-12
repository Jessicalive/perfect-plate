import { SavedRecipe } from '@/types/recipe';

export interface RecipeLabel {
  id: string;
  name: string;
  color: string;
}

// Define label categories with their keywords and colors
const LABEL_CATEGORIES = {
  // Proteins
  chicken: {
    keywords: ['chicken', 'poultry', 'breast', 'thigh', 'wing', 'tender'],
    color: 'bg-orange-500/20 text-orange-500 border-orange-500/30 dark:bg-orange-500/20 dark:text-orange-400 dark:border-orange-500/30'
  },
  beef: {
    keywords: ['beef', 'steak', 'burger', 'meatball', 'roast beef', 'ground beef'],
    color: 'bg-red-500/20 text-red-500 border-red-500/30 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30'
  },
  pork: {
    keywords: ['pork', 'bacon', 'ham', 'sausage', 'pork chop', 'pulled pork'],
    color: 'bg-pink-500/20 text-pink-500 border-pink-500/30 dark:bg-pink-500/20 dark:text-pink-400 dark:border-pink-500/30'
  },
  fish: {
    keywords: ['fish', 'salmon', 'tuna', 'cod', 'tilapia', 'mackerel', 'trout', 'bass'],
    color: 'bg-blue-500/20 text-blue-500 border-blue-500/30 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30'
  },
  shrimp: {
    keywords: ['shrimp', 'prawn', 'scampi'],
    color: 'bg-cyan-500/20 text-cyan-500 border-cyan-500/30 dark:bg-cyan-500/20 dark:text-cyan-400 dark:border-cyan-500/30'
  },
  vegetarian: {
    keywords: ['vegetarian', 'vegan', 'plant-based', 'tofu', 'tempeh', 'seitan'],
    color: 'bg-green-500/20 text-green-500 border-green-500/30 dark:bg-green-500/20 dark:text-green-400 dark:border-green-500/30'
  },
  
  // Meal types
  salad: {
    keywords: ['salad', 'greens', 'lettuce', 'spinach', 'arugula', 'kale'],
    color: 'bg-emerald-500/20 text-emerald-500 border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30'
  },
  soup: {
    keywords: ['soup', 'stew', 'broth', 'chowder', 'bisque'],
    color: 'bg-amber-500/20 text-amber-500 border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30'
  },
  pasta: {
    keywords: ['pasta', 'spaghetti', 'penne', 'fettuccine', 'linguine', 'rigatoni'],
    color: 'bg-yellow-500/20 text-yellow-500 border-yellow-500/30 dark:bg-yellow-500/20 dark:text-yellow-400 dark:border-yellow-500/30'
  },
  dessert: {
    keywords: ['dessert', 'cake', 'cookie', 'pie', 'ice cream', 'chocolate', 'sweet', 'candy', 'brownie', 'muffin', 'cupcake'],
    color: 'bg-purple-500/20 text-purple-500 border-purple-500/30 dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-500/30'
  },
  breakfast: {
    keywords: ['breakfast', 'pancake', 'waffle', 'omelette', 'scrambled', 'french toast', 'oatmeal', 'cereal'],
    color: 'bg-indigo-500/20 text-indigo-500 border-indigo-500/30 dark:bg-indigo-500/20 dark:text-indigo-400 dark:border-indigo-500/30'
  },
  snack: {
    keywords: ['snack', 'appetizer', 'dip', 'chips', 'crackers', 'trail mix'],
    color: 'bg-slate-500/20 text-slate-500 border-slate-500/30 dark:bg-slate-500/20 dark:text-slate-400 dark:border-slate-500/30'
  }
};

export function generateLabels(title: string): RecipeLabel[] {
  const labels: RecipeLabel[] = [];
  const lowerTitle = title.toLowerCase();
  
  // Check each category for matches
  Object.entries(LABEL_CATEGORIES).forEach(([categoryName, category]) => {
    const hasMatch = category.keywords.some(keyword => 
      lowerTitle.includes(keyword.toLowerCase())
    );
    
    if (hasMatch) {
      labels.push({
        id: categoryName,
        name: categoryName.charAt(0).toUpperCase() + categoryName.slice(1),
        color: category.color
      });
    }
  });
  
  return labels;
}

export function getAllLabels(): RecipeLabel[] {
  return Object.entries(LABEL_CATEGORIES).map(([categoryName, category]) => ({
    id: categoryName,
    name: categoryName.charAt(0).toUpperCase() + categoryName.slice(1),
    color: category.color
  }));
}

export function getUsedLabels(): RecipeLabel[] {
  // Get all saved recipes
  const savedRecipes = JSON.parse(localStorage.getItem('savedRecipes') || '[]');
  
  // Collect all unique label IDs that are actually used
  const usedLabelIds = new Set<string>();
  
  savedRecipes.forEach((recipe: SavedRecipe) => {
    if (recipe.labels && Array.isArray(recipe.labels)) {
      recipe.labels.forEach((label: RecipeLabel) => {
        usedLabelIds.add(label.id);
      });
    }
  });
  
  // Return only the labels that are actually used
  return Object.entries(LABEL_CATEGORIES)
    .filter(([categoryName]) => usedLabelIds.has(categoryName))
    .map(([categoryName, category]) => ({
      id: categoryName,
      name: categoryName.charAt(0).toUpperCase() + categoryName.slice(1),
      color: category.color
    }));
} 