import { Recipe, SavedRecipe, Ingredient, RecipeFolder, SavedRecipesData } from '@/types/recipe';
import { generateLabels, RecipeLabel } from '@/utils/labelUtils';

// Make storage key user-specific
export const getStorageKey = (userId?: string): string => {
  return userId ? `savedRecipesData_${userId}` : 'savedRecipesData_anonymous';
};

const FAVORITE_FOLDER_ID = 'favorite';

/**
 * Migrates old flat saved recipes array to the new folders+recipes structure
 */
const migrateSavedRecipes = (userId?: string): void => {
  const storageKey = getStorageKey(userId);
  const stored = localStorage.getItem(storageKey);
  if (stored) return; // Already migrated

  // Try to get old flat array (check both user-specific and global)
  const oldKeys = ['savedRecipes', 'savedRecipesData'];
  let oldStored = null;
  
  for (const key of oldKeys) {
    oldStored = localStorage.getItem(key);
    if (oldStored) {
      console.log(`Found old data in ${key}:`, oldStored);
      break;
    }
  }
  
  if (!oldStored) {
    // No data at all, initialize empty
    const initialData: SavedRecipesData = {
      folders: [
        {
          id: FAVORITE_FOLDER_ID,
          name: 'Favorite',
          icon: 'heart' as const,
          recipeIds: [],
          createdAt: new Date().toISOString(),
          createdByUser: false,
        },
      ],
      recipes: [],
    };
    localStorage.setItem(storageKey, JSON.stringify(initialData));
    console.log(`Initialized empty data for user ${userId || 'anonymous'}`);
    return;
  }
  
  try {
    const oldRecipes: SavedRecipe[] = JSON.parse(oldStored);
    console.log(`Migrating ${oldRecipes.length} recipes for user ${userId || 'anonymous'}`);
    
    const favoriteIds: string[] = [];
    const recipes: SavedRecipe[] = oldRecipes.map((r) => {
      if (r.favorited) favoriteIds.push(r.id);
      return { ...r, favorited: undefined };
    });
    
    const data: SavedRecipesData = {
      folders: [
        {
          id: FAVORITE_FOLDER_ID,
          name: 'Favorite',
          icon: 'heart' as const,
          recipeIds: favoriteIds,
          createdAt: new Date().toISOString(),
          createdByUser: false,
        },
      ],
      recipes,
    };
    
    localStorage.setItem(storageKey, JSON.stringify(data));
    console.log(`Successfully migrated data for user ${userId || 'anonymous'}:`, data);
    
    // Clean up old storage keys
    oldKeys.forEach(key => localStorage.removeItem(key));
  } catch (e) {
    console.error('Migration error:', e);
    // If migration fails, still initialize with empty data
    const initialData: SavedRecipesData = {
      folders: [
        {
          id: FAVORITE_FOLDER_ID,
          name: 'Favorite',
          icon: 'heart' as const,
          recipeIds: [],
          createdAt: new Date().toISOString(),
          createdByUser: false,
        },
      ],
      recipes: [],
    };
    localStorage.setItem(storageKey, JSON.stringify(initialData));
  }
};

/**
 * Emergency recovery function to restore lost recipes
 */
export const recoverLostRecipes = (): void => {
  console.log('Attempting to recover lost recipes...');
  
  // Check all possible storage keys
  const allKeys = Object.keys(localStorage);
  const recipeKeys = allKeys.filter(key => 
    key.includes('savedRecipes') || 
    key.includes('recipe') || 
    key.includes('favorite')
  );
  
  console.log('Found potential recipe storage keys:', recipeKeys);
  
  let recoveredData: SavedRecipesData | null = null;
  
  for (const key of recipeKeys) {
    try {
      const stored = localStorage.getItem(key);
      if (stored) {
        const parsed = JSON.parse(stored);
        console.log(`Checking key ${key}:`, parsed);
        
        // If it's an array of recipes (old format)
        if (Array.isArray(parsed)) {
          const recipes = parsed as SavedRecipe[];
          const favoriteIds = recipes.filter(r => r.favorited).map(r => r.id);
          
          recoveredData = {
            folders: [
              {
                id: FAVORITE_FOLDER_ID,
                name: 'Favorite',
                icon: 'heart' as const,
                recipeIds: favoriteIds,
                createdAt: new Date().toISOString(),
                createdByUser: false,
              },
            ],
            recipes: recipes.map(r => ({ ...r, favorited: undefined })),
          };
          break;
        }
        
        // If it's already in the new format
        if (parsed.folders && parsed.recipes) {
          recoveredData = parsed;
          break;
        }
      }
    } catch (e) {
      console.error(`Error parsing key ${key}:`, e);
    }
  }
  
  if (recoveredData) {
    console.log('Recovered data:', recoveredData);
    // Save to both anonymous and current user storage
    localStorage.setItem('savedRecipesData_anonymous', JSON.stringify(recoveredData));
    
    // Try to get current user ID from auth context
    const currentUser = JSON.parse(localStorage.getItem('sb-cllytmjbemgebxlaegjw-auth-token') || '{}');
    if (currentUser.currentSession?.user?.id) {
      const userId = currentUser.currentSession.user.id;
      localStorage.setItem(`savedRecipesData_${userId}`, JSON.stringify(recoveredData));
      console.log(`Saved recovered data for user ${userId}`);
    }
    
    // Dispatch event to refresh UI
    window.dispatchEvent(new CustomEvent('savedRecipesChanged'));
  } else {
    console.log('No recoverable data found');
  }
};

/**
 * Gets the full SavedRecipesData object for a specific user
 */
export const getSavedRecipesData = (userId?: string): SavedRecipesData => {
  migrateSavedRecipes(userId);
  const storageKey = getStorageKey(userId);
  const stored = localStorage.getItem(storageKey);
  if (!stored) {
    // If no stored data, create default structure with favorites folder
    const defaultData: SavedRecipesData = {
      folders: [
        {
          id: FAVORITE_FOLDER_ID,
          name: 'Favorite',
          icon: 'heart' as const,
          recipeIds: [],
          createdAt: new Date().toISOString(),
          createdByUser: false,
        },
      ],
      recipes: [],
    };
    localStorage.setItem(storageKey, JSON.stringify(defaultData));
    return defaultData;
  }
  try {
    const data = JSON.parse(stored);
    // Ensure favorites folder exists
    if (!data.folders || !data.folders.find(f => f.id === FAVORITE_FOLDER_ID)) {
      data.folders = data.folders || [];
      data.folders.unshift({
        id: FAVORITE_FOLDER_ID,
        name: 'Favorite',
        icon: 'heart' as const,
        recipeIds: [],
        createdAt: new Date().toISOString(),
        createdByUser: false,
      });
      localStorage.setItem(storageKey, JSON.stringify(data));
    }
    return data;
  } catch {
    // If parsing fails, create default structure
    const defaultData: SavedRecipesData = {
      folders: [
        {
          id: FAVORITE_FOLDER_ID,
          name: 'Favorite',
          icon: 'heart' as const,
          recipeIds: [],
          createdAt: new Date().toISOString(),
          createdByUser: false,
        },
      ],
      recipes: [],
    };
    localStorage.setItem(storageKey, JSON.stringify(defaultData));
    return defaultData;
  }
};

/**
 * Saves the full SavedRecipesData object for a specific user
 */
export const setSavedRecipesData = (data: SavedRecipesData, userId?: string) => {
  const storageKey = getStorageKey(userId);
  localStorage.setItem(storageKey, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent('savedRecipesChanged', { detail: { userId } }));
};

/**
 * Save a recipe (adds to recipes array, not to any folder by default)
 */
export const saveRecipe = (recipe: Recipe, userId?: string): void => {
  migrateSavedRecipes(userId);
  const data = getSavedRecipesData(userId);
  const savedRecipe: SavedRecipe = {
    id: Date.now().toString(),
    title: recipe.name,
    ingredients: recipe.ingredients.map(ing => `${ing.amount}${ing.unit ? ` ${ing.unit}` : ''} ${ing.name}`),
    instructions: recipe.instructions,
    nutrition: recipe.nutrition,
    servings: recipe.servings,
    savedAt: new Date().toISOString(),
    originalRecipe: recipe,
    checkedIngredients: recipe.checkedIngredients ? Array.from(recipe.checkedIngredients) : [],
    labels: [],
  };
  data.recipes.push(savedRecipe);
  setSavedRecipesData(data, userId);
};

/**
 * Get all recipes (ungrouped) for a specific user
 */
export const getAllRecipes = (userId?: string): SavedRecipe[] => {
  return getSavedRecipesData(userId).recipes;
};

/**
 * Get all folders for a specific user
 */
export const getAllFolders = (userId?: string): RecipeFolder[] => {
  return getSavedRecipesData(userId).folders;
};

/**
 * Get recipes in a folder for a specific user
 */
export const getRecipesInFolder = (folderId: string, userId?: string): SavedRecipe[] => {
  const data = getSavedRecipesData(userId);
  const folder = data.folders.find(f => f.id === folderId);
  if (!folder) return [];
  return folder.recipeIds.map(id => data.recipes.find(r => r.id === id)).filter(Boolean) as SavedRecipe[];
};

/**
 * Add a recipe to a folder for a specific user
 */
export const addRecipeToFolder = (recipeId: string, folderId: string, userId?: string) => {
  const data = getSavedRecipesData(userId);
  const folder = data.folders.find(f => f.id === folderId);
  if (!folder) return;
  if (!folder.recipeIds.includes(recipeId)) folder.recipeIds.push(recipeId);
  setSavedRecipesData(data, userId);
};

/**
 * Remove a recipe from a folder for a specific user
 */
export const removeRecipeFromFolder = (recipeId: string, folderId: string, userId?: string) => {
  const data = getSavedRecipesData(userId);
  const folder = data.folders.find(f => f.id === folderId);
  if (!folder) return;
  folder.recipeIds = folder.recipeIds.filter(id => id !== recipeId);
  setSavedRecipesData(data, userId);
};

/**
 * Create a new folder for a specific user
 */
export const createFolder = (name: string, recipeIds: string[] = [], userId?: string): RecipeFolder => {
  const data = getSavedRecipesData(userId);
  const newFolder: RecipeFolder = {
    id: `folder-${Date.now()}`,
    name,
    icon: 'folder' as const,
    recipeIds,
    createdAt: new Date().toISOString(),
    createdByUser: true,
  };
  data.folders.push(newFolder);
  setSavedRecipesData(data, userId);
  return newFolder;
};

/**
 * Delete a folder for a specific user
 */
export const deleteFolder = (folderId: string, userId?: string) => {
  const data = getSavedRecipesData(userId);
  data.folders = data.folders.filter(f => f.id !== folderId);
  setSavedRecipesData(data, userId);
};

/**
 * Update folder name and icon for a specific user
 */
export const updateFolder = (folderId: string, updates: { name?: string; icon?: RecipeFolder['icon'] }, userId?: string) => {
  const data = getSavedRecipesData(userId);
  const folder = data.folders.find(f => f.id === folderId);
  if (!folder) return;
  
  if (updates.name !== undefined) folder.name = updates.name;
  if (updates.icon !== undefined) folder.icon = updates.icon;
  
  setSavedRecipesData(data, userId);
};

/**
 * Add labels to a recipe for a specific user
 */
export const addLabelsToRecipe = (recipeId: string, labels: RecipeLabel[], userId?: string) => {
  const data = getSavedRecipesData(userId);
  const recipe = data.recipes.find(r => r.id === recipeId);
  if (!recipe) return;
  
  // Add new labels without duplicates
  labels.forEach(newLabel => {
    if (!recipe.labels.some(existingLabel => existingLabel.id === newLabel.id)) {
      recipe.labels.push(newLabel);
    }
  });
  
  setSavedRecipesData(data, userId);
};

/**
 * Remove labels from a recipe for a specific user
 */
export const removeLabelsFromRecipe = (recipeId: string, labelIds: string[], userId?: string) => {
  const data = getSavedRecipesData(userId);
  const recipe = data.recipes.find(r => r.id === recipeId);
  if (!recipe) return;
  
  recipe.labels = recipe.labels.filter(label => !labelIds.includes(label.id));
  setSavedRecipesData(data, userId);
};

/**
 * Get all unique labels used across all recipes for a specific user
 */
export const getAllLabels = (userId?: string): RecipeLabel[] => {
  const data = getSavedRecipesData(userId);
  const labelMap = new Map<string, RecipeLabel>();
  
  data.recipes.forEach(recipe => {
    recipe.labels.forEach(label => {
      if (!labelMap.has(label.id)) {
        labelMap.set(label.id, label);
      }
    });
  });
  
  return Array.from(labelMap.values());
};

/**
 * Checks if a recipe is already saved for a specific user
 */
export const isRecipeSaved = (recipeName: string, userId?: string): boolean => {
  const recipes = getSavedRecipesData(userId).recipes;
  return recipes.some(recipe => recipe.title === recipeName);
};

/**
 * Updates checked ingredients for a saved recipe for a specific user
 */
export const updateCheckedIngredients = (recipeName: string, checkedIngredients: string[], userId?: string): void => {
  const data = getSavedRecipesData(userId);
  const updatedRecipes = data.recipes.map(recipe => 
    recipe.title === recipeName 
      ? { ...recipe, checkedIngredients }
      : recipe
  );
  data.recipes = updatedRecipes;
  setSavedRecipesData(data, userId);
  
  // Dispatch custom event to notify components of the change
  window.dispatchEvent(new CustomEvent('savedRecipesChanged', { detail: { userId } }));
};

/**
 * Gets checked ingredients for a saved recipe for a specific user
 */
export const getCheckedIngredients = (recipeName: string, userId?: string): string[] => {
  const recipes = getSavedRecipesData(userId).recipes;
  const recipe = recipes.find(r => r.title === recipeName);
  return recipe?.checkedIngredients || [];
};

/**
 * Toggle favorite status of a recipe for a specific user
 */
export const toggleFavorite = (recipeId: string, userId?: string): void => {
  const data = getSavedRecipesData(userId);
  const favoriteFolder = data.folders.find(f => f.id === FAVORITE_FOLDER_ID);
  
  if (!favoriteFolder) {
    // Create favorite folder if it doesn't exist
    createFolder('Favorite', [recipeId], userId);
    return;
  }
  
  const isFavorited = favoriteFolder.recipeIds.includes(recipeId);
  if (isFavorited) {
    removeRecipeFromFolder(recipeId, FAVORITE_FOLDER_ID, userId);
  } else {
    addRecipeToFolder(recipeId, FAVORITE_FOLDER_ID, userId);
  }
};

/**
 * Delete a recipe from all folders and from the main recipes array for a specific user
 */
export const deleteRecipe = (recipeId: string, userId?: string): void => {
  const data = getSavedRecipesData(userId);
  // Remove from recipes array
  data.recipes = data.recipes.filter(r => r.id !== recipeId);
  // Remove from all folders
  data.folders.forEach(folder => {
    folder.recipeIds = folder.recipeIds.filter(id => id !== recipeId);
  });
  setSavedRecipesData(data, userId);
};

/**
 * Get the folder that contains a specific recipe for a specific user
 */
export const getFolderForRecipe = (recipeId: string, userId?: string): RecipeFolder | null => {
  const data = getSavedRecipesData(userId);
  const folder = data.folders.find(f => f.recipeIds.includes(recipeId));
  return folder || null;
}; 

/**
 * Formats an ingredient for display
 */
export const formatIngredient = (ingredient: Ingredient): string => {
  // If amount is 0, just show the ingredient name without the 0
  if (ingredient.amount === 0) {
    return ingredient.name;
  }
  
  // Normal case: show amount, unit, and name
  return `${ingredient.amount}${ingredient.unit ? ` ${ingredient.unit}` : ''} ${ingredient.name}`;
};

/**
 * Adjusts ingredient amounts based on portion size
 */
export const adjustIngredientForPortions = (ingredient: Ingredient, portions: number): Ingredient => {
  return {
    ...ingredient,
    amount: parseFloat((ingredient.amount * portions).toFixed(1))
  };
};

/**
 * Validates if a recipe object is complete
 */
export const isValidRecipe = (recipe: unknown): recipe is Recipe => {
  if (!recipe || typeof recipe !== 'object') return false;
  
  const r = recipe as Recipe;
  return (
    typeof r.name === 'string' &&
    typeof r.servings === 'number' &&
    Array.isArray(r.ingredients) &&
    Array.isArray(r.instructions) &&
    r.ingredients.length > 0 &&
    r.instructions.length > 0
  );
};

 