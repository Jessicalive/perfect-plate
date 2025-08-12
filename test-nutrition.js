// Test nutrition calculation with Budget Bytes recipe ingredients
const ingredients = [
  "½ lb penne pasta ($0.49)",
  "1 yellow onion (small dice, 340g, 1.5 cups, $0.78)",
  "2 cloves garlic (minced, 1 Tbsp, $0.12)",
  "1 Tbsp olive oil ($0.18)",
  "14.5 oz. diced tomatoes (1 can, $0.96)",
  "½ tsp dried oregano ($0.12)",
  "½ tsp dried basil ($0.13)",
  "⅛ tsp crushed red pepper ($0.02)",
  "½ tsp salt ($0.02)",
  "½ tsp freshly cracked black pepper ($0.08)",
  "2 Tbsp tomato paste ($0.14)",
  "½ cup water ($0.00)",
  "2 oz cream cheese ($0.46)",
  "¼ cup grated Parmesan (30g, $0.51)",
  "4 oz fresh spinach ($0.79)"
];

// Simple test function to parse ingredients
function parseIngredientAmount(ingredientText) {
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
    const unicodeFractions = {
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

// Test each ingredient
console.log("Testing ingredient parsing:");
ingredients.forEach((ingredient, index) => {
  const result = parseIngredientAmount(ingredient);
  console.log(`${index + 1}. "${ingredient}"`);
  console.log(`   → Amount: ${result.amount}, Unit: "${result.unit}", Name: "${result.name}"`);
  console.log('');
}); 