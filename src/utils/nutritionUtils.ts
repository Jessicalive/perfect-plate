export interface NutritionData {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sodium: number;
}

// Common food database with nutritional values per 100g
const FOOD_DATABASE: Record<string, NutritionData> = {
  // Proteins
  'chicken breast': { calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, sodium: 74 },
  'chicken': { calories: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0, sodium: 74 },
  'beef': { calories: 250, protein: 26, carbs: 0, fat: 15, fiber: 0, sodium: 72 },
  'ground beef': { calories: 332, protein: 23, carbs: 0, fat: 27, fiber: 0, sodium: 72 },
  'pork': { calories: 242, protein: 27, carbs: 0, fat: 14, fiber: 0, sodium: 62 },
  'bacon': { calories: 541, protein: 37, carbs: 1.4, fat: 42, fiber: 0, sodium: 2331 },
  'salmon': { calories: 208, protein: 25, carbs: 0, fat: 12, fiber: 0, sodium: 59 },
  'fish': { calories: 206, protein: 22, carbs: 0, fat: 12, fiber: 0, sodium: 61 },
  'tuna': { calories: 144, protein: 30, carbs: 0, fat: 1, fiber: 0, sodium: 39 },
  'shrimp': { calories: 99, protein: 24, carbs: 0.2, fat: 0.3, fiber: 0, sodium: 111 },
  'eggs': { calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0, sodium: 124 },
  'egg': { calories: 155, protein: 13, carbs: 1.1, fat: 11, fiber: 0, sodium: 124 },
  'tofu': { calories: 76, protein: 8, carbs: 1.9, fat: 4.8, fiber: 0.3, sodium: 7 },
  
  // Dairy
  'milk': { calories: 42, protein: 3.4, carbs: 5, fat: 1, fiber: 0, sodium: 44 },
  'cheese': { calories: 402, protein: 25, carbs: 1.3, fat: 33, fiber: 0, sodium: 621 },
  'cheddar cheese': { calories: 402, protein: 25, carbs: 1.3, fat: 33, fiber: 0, sodium: 621 },
  'parmesan': { calories: 431, protein: 38, carbs: 4.1, fat: 29, fiber: 0, sodium: 1529 },
  'yogurt': { calories: 59, protein: 10, carbs: 3.6, fat: 0.4, fiber: 0, sodium: 36 },
  'butter': { calories: 717, protein: 0.9, carbs: 0.1, fat: 81, fiber: 0, sodium: 11 },
  'cream': { calories: 340, protein: 2.1, carbs: 2.8, fat: 37, fiber: 0, sodium: 38 },
  
  // Grains & Starches
  'rice': { calories: 130, protein: 2.7, carbs: 28, fat: 0.3, fiber: 0.4, sodium: 1 },
  'pasta': { calories: 131, protein: 5, carbs: 25, fat: 1.1, fiber: 1.8, sodium: 6 },
  'bread': { calories: 265, protein: 9, carbs: 49, fat: 3.2, fiber: 2.7, sodium: 491 },
  'flour': { calories: 364, protein: 10, carbs: 76, fat: 1, fiber: 2.7, sodium: 2 },
  'oatmeal': { calories: 68, protein: 2.4, carbs: 12, fat: 1.4, fiber: 1.7, sodium: 49 },
  'oats': { calories: 389, protein: 17, carbs: 66, fat: 6.9, fiber: 10.6, sodium: 2 },
  'quinoa': { calories: 120, protein: 4.4, carbs: 22, fat: 1.9, fiber: 2.8, sodium: 7 },
  
  // Vegetables
  'onion': { calories: 40, protein: 1.1, carbs: 9.3, fat: 0.1, fiber: 1.7, sodium: 4 },
  'garlic': { calories: 149, protein: 6.4, carbs: 33, fat: 0.5, fiber: 2.1, sodium: 17 },
  'tomato': { calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2, sodium: 5 },
  'tomatoes': { calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2, sodium: 5 },
  'lettuce': { calories: 15, protein: 1.4, carbs: 2.9, fat: 0.1, fiber: 1.3, sodium: 28 },
  'spinach': { calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, sodium: 79 },
  'carrot': { calories: 41, protein: 0.9, carbs: 10, fat: 0.2, fiber: 2.8, sodium: 69 },
  'carrots': { calories: 41, protein: 0.9, carbs: 10, fat: 0.2, fiber: 2.8, sodium: 69 },
  'broccoli': { calories: 34, protein: 2.8, carbs: 7, fat: 0.4, fiber: 2.6, sodium: 33 },
  'cauliflower': { calories: 25, protein: 1.9, carbs: 5, fat: 0.3, fiber: 2, sodium: 30 },
  'bell pepper': { calories: 31, protein: 1, carbs: 7, fat: 0.3, fiber: 2.1, sodium: 4 },
  'pepper': { calories: 31, protein: 1, carbs: 7, fat: 0.3, fiber: 2.1, sodium: 4 },
  'mushroom': { calories: 22, protein: 3.1, carbs: 3.3, fat: 0.3, fiber: 1, sodium: 5 },
  'mushrooms': { calories: 22, protein: 3.1, carbs: 3.3, fat: 0.3, fiber: 1, sodium: 5 },
  'potato': { calories: 77, protein: 2, carbs: 17, fat: 0.1, fiber: 2.2, sodium: 6 },
  'potatoes': { calories: 77, protein: 2, carbs: 17, fat: 0.1, fiber: 2.2, sodium: 6 },
  'sweet potato': { calories: 86, protein: 1.6, carbs: 20, fat: 0.1, fiber: 3, sodium: 55 },
  'corn': { calories: 86, protein: 3.2, carbs: 19, fat: 1.2, fiber: 2.7, sodium: 15 },
  
  // Fruits
  'apple': { calories: 52, protein: 0.3, carbs: 14, fat: 0.2, fiber: 2.4, sodium: 1 },
  'banana': { calories: 89, protein: 1.1, carbs: 23, fat: 0.3, fiber: 2.6, sodium: 1 },
  'orange': { calories: 47, protein: 0.9, carbs: 12, fat: 0.1, fiber: 2.4, sodium: 0 },
  'lemon': { calories: 29, protein: 1.1, carbs: 9, fat: 0.3, fiber: 2.8, sodium: 2 },
  'lime': { calories: 30, protein: 0.7, carbs: 10, fat: 0.2, fiber: 2.8, sodium: 2 },
  'avocado': { calories: 160, protein: 2, carbs: 9, fat: 15, fiber: 6.7, sodium: 7 },
  
  // Nuts & Seeds
  'almond': { calories: 579, protein: 21, carbs: 22, fat: 50, fiber: 12.5, sodium: 1 },
  'almonds': { calories: 579, protein: 21, carbs: 22, fat: 50, fiber: 12.5, sodium: 1 },
  'walnut': { calories: 654, protein: 15, carbs: 14, fat: 65, fiber: 6.7, sodium: 2 },
  'walnuts': { calories: 654, protein: 15, carbs: 14, fat: 65, fiber: 6.7, sodium: 2 },
  'peanut': { calories: 567, protein: 26, carbs: 16, fat: 49, fiber: 8.5, sodium: 18 },
  'peanuts': { calories: 567, protein: 26, carbs: 16, fat: 49, fiber: 8.5, sodium: 18 },
  'sunflower seed': { calories: 584, protein: 21, carbs: 20, fat: 51, fiber: 8.6, sodium: 9 },
  'chia seed': { calories: 486, protein: 17, carbs: 42, fat: 31, fiber: 34.4, sodium: 16 },
  
  // Oils & Fats
  'olive oil': { calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0, sodium: 2 },
  'vegetable oil': { calories: 884, protein: 0, carbs: 0, fat: 100, fiber: 0, sodium: 0 },
  'coconut oil': { calories: 862, protein: 0, carbs: 0, fat: 100, fiber: 0, sodium: 0 },
  
  // Sweeteners
  'sugar': { calories: 387, protein: 0, carbs: 100, fat: 0, fiber: 0, sodium: 1 },
  'honey': { calories: 304, protein: 0.3, carbs: 82, fat: 0, fiber: 0.2, sodium: 4 },
  'maple syrup': { calories: 260, protein: 0, carbs: 67, fat: 0, fiber: 0, sodium: 12 },
  
  // Herbs & Spices
  'salt': { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 38758 },
  'black pepper': { calories: 251, protein: 10, carbs: 64, fat: 3.3, fiber: 25.3, sodium: 20 },
  'basil': { calories: 22, protein: 3.2, carbs: 2.6, fat: 0.6, fiber: 1.6, sodium: 4 },
  'oregano': { calories: 265, protein: 9, carbs: 69, fat: 4.3, fiber: 42.5, sodium: 25 },
  'thyme': { calories: 101, protein: 5.6, carbs: 24, fat: 1.7, fiber: 14, sodium: 9 },
  'rosemary': { calories: 131, protein: 3.3, carbs: 21, fat: 5.9, fiber: 14.1, sodium: 26 },
  
  // Common ingredients
  'water': { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0, sodium: 0 },
  'stock': { calories: 6, protein: 1.2, carbs: 0.3, fat: 0.1, fiber: 0, sodium: 250 },
  'broth': { calories: 6, protein: 1.2, carbs: 0.3, fat: 0.1, fiber: 0, sodium: 250 },
  'vinegar': { calories: 18, protein: 0, carbs: 0.9, fat: 0, fiber: 0, sodium: 2 },
  'soy sauce': { calories: 60, protein: 8, carbs: 5.6, fat: 0.1, fiber: 0.8, sodium: 5493 },
  'worcestershire sauce': { calories: 78, protein: 0, carbs: 20, fat: 0, fiber: 0, sodium: 1030 },
  'ketchup': { calories: 102, protein: 1.2, carbs: 24, fat: 0.1, fiber: 0.3, sodium: 907 },
  'mustard': { calories: 66, protein: 4.4, carbs: 5.8, fat: 4.4, fiber: 4, sodium: 1135 },
  'mayonnaise': { calories: 680, protein: 1, carbs: 0.6, fat: 75, fiber: 0, sodium: 635 },
  
  // Recipe-specific ingredients
  'penne': { calories: 131, protein: 5, carbs: 25, fat: 1.1, fiber: 1.8, sodium: 6 },
  'diced tomatoes': { calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2, fiber: 1.2, sodium: 5 },
  'tomato paste': { calories: 82, protein: 4.3, carbs: 19, fat: 0.5, fiber: 4.1, sodium: 59 },
  'cream cheese': { calories: 342, protein: 6, carbs: 4.1, fat: 34, fiber: 0, sodium: 321 },
  'parmesan cheese': { calories: 431, protein: 38, carbs: 4.1, fat: 29, fiber: 0, sodium: 1529 },
  'fresh spinach': { calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4, fiber: 2.2, sodium: 79 },
  'dried oregano': { calories: 265, protein: 9, carbs: 69, fat: 4.3, fiber: 42.5, sodium: 25 },
  'dried basil': { calories: 22, protein: 3.2, carbs: 2.6, fat: 0.6, fiber: 1.6, sodium: 4 },
  'crushed red pepper': { calories: 282, protein: 12, carbs: 54, fat: 12, fiber: 27.3, sodium: 20 }
};

// Helper function to extract amount and unit from ingredient string
function parseIngredientAmount(ingredientText: string): { amount: number; unit: string; name: string } {
  const text = ingredientText.toLowerCase().trim();
  
  // First, remove price information in parentheses
  const cleanText = text.replace(/\s*\([^)]*\)/g, '').trim();
  
  // Match patterns like "2 cups flour", "1/2 tsp salt", "3 large eggs", "½ lb pasta"
  // Also handle unicode fractions like ½, ⅓, ¼, etc.
  const amountMatch = cleanText.match(/^([½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅐⅛⅜⅝⅞⅑⅒]|\d+(?:\.\d+)?(?:\/\d+)?(?:\s+\d+\/\d+)?)\s*(cup|tbsp|tsp|oz|lb|g|kg|ml|l|large|medium|small|clove|cloves|slice|can|jar|package|bunch|head|stalk|piece|pieces|whole|halves|dash|pinch|to taste)?\s*(.+)$/);
  
  if (amountMatch) {
    const amountStr = amountMatch[1];
    const unit = amountMatch[2] || '';
    const name = amountMatch[3].trim();
    
    // Parse fractions and mixed numbers
    let amount = 0;
    
    // Handle unicode fractions
    const unicodeFractions: Record<string, number> = {
      '½': 0.5, '⅓': 1/3, '⅔': 2/3, '¼': 0.25, '¾': 0.75,
      '⅕': 0.2, '⅖': 0.4, '⅗': 0.6, '⅘': 0.8, '⅙': 1/6,
      '⅚': 5/6, '⅐': 1/7, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625,
      '⅞': 0.875, '⅑': 1/9, '⅒': 0.1
    };
    
    if (unicodeFractions[amountStr]) {
      amount = unicodeFractions[amountStr];
    } else if (amountStr.includes('/')) {
      if (amountStr.includes(' ')) {
        // Mixed number like "1 1/2"
        const parts = amountStr.split(' ');
        amount = parseInt(parts[0]) + (parseInt(parts[1].split('/')[0]) / parseInt(parts[1].split('/')[1]));
      } else {
        // Simple fraction like "1/2"
        const parts = amountStr.split('/');
        amount = parseInt(parts[0]) / parseInt(parts[1]);
      }
    } else {
      amount = parseFloat(amountStr);
    }
    
    return { amount, unit, name };
  }
  
  // No amount found, treat as whole ingredient
  return { amount: 1, unit: 'whole', name: cleanText };
}

// Convert units to grams for calculation
function convertToGrams(amount: number, unit: string): number {
  const unitConversions: Record<string, number> = {
    'cup': 240, // 1 cup = 240g (approximate for most ingredients)
    'tbsp': 15, // 1 tbsp = 15g
    'tsp': 5,   // 1 tsp = 5g
    'oz': 28.35, // 1 oz = 28.35g
    'lb': 453.6, // 1 lb = 453.6g
    'g': 1,
    'kg': 1000,
    'ml': 1,    // 1ml ≈ 1g for most liquids
    'l': 1000,
    'large': 50, // Approximate weights for common items
    'medium': 40,
    'small': 30,
    'clove': 3,  // Garlic clove
    'cloves': 3, // Garlic cloves
    'slice': 20, // Bread slice
    'can': 400,  // Standard can
    'jar': 500,  // Standard jar
    'package': 200, // Standard package
    'bunch': 100, // Herbs bunch
    'head': 500,  // Lettuce head
    'stalk': 50,  // Celery stalk
    'piece': 30,  // Generic piece
    'pieces': 30,
    'whole': 100, // Generic whole item
    'halves': 50,
    'dash': 0.5,
    'pinch': 0.25,
    'to taste': 0
  };
  
  return amount * (unitConversions[unit] || 1);
}

// Find the best matching food item in the database
function findBestMatch(ingredientName: string): string | null {
  const name = ingredientName.toLowerCase().trim();
  
  // Direct match
  if (FOOD_DATABASE[name]) {
    return name;
  }
  
  // Try to find partial matches
  for (const foodItem of Object.keys(FOOD_DATABASE)) {
    if (name.includes(foodItem) || foodItem.includes(name)) {
      return foodItem;
    }
  }
  
  // Try matching individual words
  const words = name.split(/\s+/);
  for (const word of words) {
    if (word.length > 2 && FOOD_DATABASE[word]) {
      return word;
    }
  }
  
  return null;
}

// Calculate nutrition for a single ingredient
function calculateIngredientNutrition(ingredientText: string): NutritionData {
  const { amount, unit, name } = parseIngredientAmount(ingredientText);
  const grams = convertToGrams(amount, unit);
  
  const bestMatch = findBestMatch(name);
  if (!bestMatch) {
    // Default nutrition for unknown ingredients
    return {
      calories: grams * 2, // Rough estimate
      protein: grams * 0.1,
      carbs: grams * 0.2,
      fat: grams * 0.05,
      fiber: grams * 0.02,
      sodium: grams * 0.5
    };
  }
  
  const nutritionPer100g = FOOD_DATABASE[bestMatch];
  const multiplier = grams / 100;
  
  return {
    calories: Math.round(nutritionPer100g.calories * multiplier),
    protein: Math.round(nutritionPer100g.protein * multiplier * 10) / 10,
    carbs: Math.round(nutritionPer100g.carbs * multiplier * 10) / 10,
    fat: Math.round(nutritionPer100g.fat * multiplier * 10) / 10,
    fiber: Math.round(nutritionPer100g.fiber * multiplier * 10) / 10,
    sodium: Math.round(nutritionPer100g.sodium * multiplier)
  };
}

// Calculate total nutrition from ingredients list
export function calculateNutritionFromIngredients(ingredients: string[]): NutritionData {
  const totalNutrition: NutritionData = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sodium: 0
  };
  
  for (const ingredient of ingredients) {
    const nutrition = calculateIngredientNutrition(ingredient);
    totalNutrition.calories += nutrition.calories;
    totalNutrition.protein += nutrition.protein;
    totalNutrition.carbs += nutrition.carbs;
    totalNutrition.fat += nutrition.fat;
    totalNutrition.fiber += nutrition.fiber;
    totalNutrition.sodium += nutrition.sodium;
  }
  
  return {
    calories: Math.round(totalNutrition.calories),
    protein: Math.round(totalNutrition.protein * 10) / 10,
    carbs: Math.round(totalNutrition.carbs * 10) / 10,
    fat: Math.round(totalNutrition.fat * 10) / 10,
    fiber: Math.round(totalNutrition.fiber * 10) / 10,
    sodium: Math.round(totalNutrition.sodium)
  };
}

export { parseIngredientAmount }; 