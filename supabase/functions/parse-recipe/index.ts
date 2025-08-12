import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Add Ingredient type
interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  imperial: string;
}

interface Recipe {
  name: string;
  servings: number;
  ingredients: Ingredient[];
  instructions: string[];
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    fiber: number;
    sodium: number;
  };
  summary: string;
}

interface StructuredData {
  name?: string;
  recipeInstructions?: string | string[];
  recipeIngredient?: string[];
  recipeYield?: string;
  [key: string]: unknown;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { url, type } = await req.json();
    console.log('Parsing recipe from:', url, 'type:', type);

    if (type === 'url') {
      // Fetch the webpage content
      console.log('Fetching HTML from:', url);
      const response = await fetch(url);
      const html = await response.text();
      console.log('HTML length:', html.length);
      
      // Parse recipe using common recipe schema patterns
      const recipe = parseRecipeFromHtml(html, url);
      
      return new Response(JSON.stringify(recipe), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    } else if (type === 'image') {
      // For now, return a message that image parsing needs OCR/AI
      return new Response(JSON.stringify({
        error: 'Image parsing requires OCR/AI integration. Please use recipe URLs for now.'
      }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

  } catch (error) {
    console.error('Error parsing recipe:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});

function detectRecipeSite(url: string): string {
  if (url.includes('allrecipes.com')) return 'allrecipes';
  if (url.includes('foodnetwork.com')) return 'foodnetwork';
  if (url.includes('epicurious.com')) return 'epicurious';
  if (url.includes('bonappetit.com')) return 'bonappetit';
  if (url.includes('seriouseats.com')) return 'seriouseats';
  if (url.includes('kingarthurbaking.com')) return 'kingarthur';
  if (url.includes('tasteofhome.com')) return 'tasteofhome';
  if (url.includes('simplyrecipes.com')) return 'simplyrecipes';
  return 'generic';
}

function parseRecipeFromHtml(html: string, url: string): Recipe {
  console.log('Parsing recipe from URL:', url);
  
  const site = detectRecipeSite(url);
  console.log('Detected site:', site);
  
  // First, try to find structured data (JSON-LD)
  const structuredData = parseStructuredRecipe(html);
  if (structuredData) {
    console.log('Found structured data, using it');
    return structuredData;
  }
  
  // Fall back to site-specific HTML parsing
  return parseHtmlRecipe(html, url, site);
}

function parseStructuredRecipe(html: string): Recipe | null {
  // Look for JSON-LD structured data (most common for recipes)
  const jsonLdMatches = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gis);
  
  if (jsonLdMatches) {
    for (const match of jsonLdMatches) {
      try {
        const jsonContent = match.replace(/<script[^>]*type="application\/ld\+json"[^>]*>|<\/script>/gi, '');
        const data = JSON.parse(jsonContent);
        
        // Handle both single objects and arrays
        const recipes = Array.isArray(data) ? data : [data];
        
        for (const item of recipes) {
          if (item['@type'] === 'Recipe' || (item['@type'] && item['@type'].includes('Recipe'))) {
            return parseStructuredRecipeData(item);
          }
        }
      } catch (e) {
        console.log('Failed to parse JSON-LD:', e);
        continue;
      }
    }
  }
  
  return null;
}

function parseStructuredRecipeData(data: StructuredData): Recipe | null {
  try {
    console.log('Parsing structured data:', JSON.stringify(data, null, 2));
    
    if (!data.name || !data.recipeInstructions || !data.recipeIngredient) {
      console.log('Missing required fields:', { 
        hasName: !!data.name, 
        hasInstructions: !!data.recipeInstructions, 
        hasIngredients: !!data.recipeIngredient 
      });
      return null;
    }

    // Handle instructions that can be strings, arrays of strings, or objects with @type and text
    let instructions: string[] = [];
    
    if (Array.isArray(data.recipeInstructions)) {
      instructions = data.recipeInstructions.map(instruction => {
        if (typeof instruction === 'string') {
          return instruction;
        } else if (typeof instruction === 'object' && instruction !== null) {
          const instructionObj = instruction as Record<string, unknown>;
          // Handle objects with @type and text properties
          if ('text' in instructionObj && typeof instructionObj.text === 'string') {
            return instructionObj.text;
          } else if ('@type' in instructionObj && instructionObj['@type'] === 'HowToStep') {
            // Handle HowToStep objects
            if ('text' in instructionObj && typeof instructionObj.text === 'string') {
              return instructionObj.text;
            } else if ('name' in instructionObj && typeof instructionObj.name === 'string') {
              return instructionObj.name;
            }
          }
          // Fallback: try to stringify the object
          return JSON.stringify(instruction);
        }
        return String(instruction);
      }).filter(instruction => instruction && instruction.trim().length > 0);
    } else if (typeof data.recipeInstructions === 'string') {
      instructions = [data.recipeInstructions];
    } else if (typeof data.recipeInstructions === 'object' && data.recipeInstructions !== null) {
      // Handle single instruction object
      const instructionObj = data.recipeInstructions as Record<string, unknown>;
      if ('text' in instructionObj && typeof instructionObj.text === 'string') {
        instructions = [instructionObj.text];
      } else {
        instructions = [JSON.stringify(data.recipeInstructions)];
      }
    }

    const ingredients = data.recipeIngredient.map(ingredientText => {
      console.log('Parsing ingredient:', ingredientText);
      const parsed = parseIngredient(ingredientText);
      console.log('Parsed result:', parsed);
      return parsed;
    });

    // Parse servings from structured data
    const servings = parseServings(data.recipeYield);

    console.log('Parsed ingredients:', ingredients);

    return {
      name: data.name,
      servings,
      ingredients,
      instructions,
      nutrition: {
        calories: 300,
        protein: 10,
        carbs: 40,
        fat: 12,
        fiber: 4,
        sodium: 350
      },
      summary: 'Recipe parsed from structured data.'
    };
  } catch (error) {
    console.error('Error parsing structured data:', error);
    return null;
  }
}

function parseHtmlRecipe(html: string, url: string, site: string = 'generic'): Recipe {
  console.log('Parsing HTML recipe from:', url);
  
  // Extract title
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const name = titleMatch ? titleMatch[1].replace(/\s*-\s*.*$/, '').trim() : 'Parsed Recipe';

  // Parse servings from HTML
  const servings = parseServingsFromHtml(html);

  // Check if this is a WPRM (WP Recipe Maker) site (like Love and Lemons)
  const isWPRM = html.includes('wprm-recipe') || html.includes('wp-recipe-maker');
  
  let ingredients: Ingredient[] = [];
  
  if (isWPRM) {
    console.log('Detected WPRM site, using WPRM-specific parsing');
    ingredients = parseWPRMIngredients(html);
  } else if (site === 'allrecipes') {
    console.log('Using Allrecipes-specific parsing');
    ingredients = parseAllrecipesIngredients(html);
  } else {
    console.log('Using generic parsing for site:', site);
    // TODO: Add site-specific parsers for other sites
    // For now, use generic parsing
    ingredients = parseGenericIngredients(html);
  }
  
  // If WPRM parsing didn't work, fall back to generic patterns
  if (ingredients.length === 0) {
    console.log('WPRM parsing failed, trying generic patterns');
    const ingredientPatterns = [
      // Allrecipes specific patterns
      /<li[^>]*class="[^"]*ingredients-item[^"]*"[^>]*>([\s\S]*?)<\/li>/gi,
      /<li[^>]*class="[^"]*ingredient[^"]*"[^>]*>([\s\S]*?)<\/li>/gi,
      // Common recipe site patterns
      /class="[^"]*ingredient[^"]*"[^>]*>([^<]+)/gi,
      /data-ingredient[^>]*>([^<]+)/gi,
      // Food Network specific
      /<span[^>]*class="[^"]*ingredient[^"]*"[^>]*>([^<]+)<\/span>/gi,
      // More generic patterns
      /<div[^>]*class="[^"]*ingredient[^"]*"[^>]*>([^<]+)<\/div>/gi,
      /<p[^>]*class="[^"]*ingredient[^"]*"[^>]*>([^<]+)<\/p>/gi,
      // Look for any list item with common measurement words (but be more specific)
      /<li[^>]*>([^<]*(?:cup|tsp|tbsp|oz|lb|gram|ml|pound|ounce|teaspoon|tablespoon|stick|can|package|jar|bottle)[^<]*)<\/li>/gi,
      // Look for spans with measurement words
      /<span[^>]*>([^<]*(?:cup|tsp|tbsp|oz|lb|gram|ml|pound|ounce|teaspoon|tablespoon|stick|can|package|jar|bottle)[^<]*)<\/span>/gi,
    ];

    for (const pattern of ingredientPatterns) {
      let match;
      while ((match = pattern.exec(html)) !== null && ingredients.length < 15) {
        let ingredientText = match[1].trim();
        
        // Clean up HTML entities and tags
        ingredientText = ingredientText
          .replace(/<[^>]+>/g, ' ') // Remove HTML tags
          .replace(/&nbsp;/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/\s+/g, ' ') // Normalize whitespace
          .trim();
        
        console.log('Extracted ingredient text:', ingredientText);
        
        if (ingredientText && ingredientText.length > 3 && !ingredientText.includes('<!--')) {
          // Skip if it's just a single measurement word
          const measurementWords = ['cup', 'cups', 'tsp', 'teaspoon', 'teaspoons', 'tbsp', 'tablespoon', 'tablespoons', 'oz', 'ounce', 'ounces', 'lb', 'pound', 'pounds'];
          if (measurementWords.some(word => ingredientText.toLowerCase() === word)) {
            console.log('Skipping single measurement word:', ingredientText);
            continue;
          }
          
          const parsed = parseIngredient(ingredientText);
          console.log('Parsed ingredient:', parsed);
          
          // Only add if it's not already a "piece" with generic name
          if (!(parsed.unit === 'piece' && (parsed.name.includes('ingredient') || parsed.name.length < 3))) {
            ingredients.push(parsed);
          }
        }
      }
    }
  }

  // Parse instructions
  let instructions: string[] = [];
  
  if (isWPRM) {
    console.log('Using WPRM instruction parsing');
    instructions = parseWPRMInstructions(html);
  }
  
  if (instructions.length === 0) {
    console.log('WPRM instruction parsing failed, trying generic patterns');
    const instructionPatterns = [
      // Common instruction patterns
      /class="[^"]*instruction[^"]*"[^>]*>([^<]+)/gi,
      /data-instruction[^>]*>([^<]+)/gi,
      // Look for numbered steps
      /<li[^>]*>\s*\d+[.)]\s*([^<]+)/gi,
      // Look for any list item that might be an instruction
      /<li[^>]*>([^<]{20,})<\/li>/gi,
    ];

    for (const pattern of instructionPatterns) {
      let match;
      while ((match = pattern.exec(html)) !== null && instructions.length < 20) {
        const text = match[1].replace(/<[^>]+>/g, '').trim();
        if (text.length > 15) {
          instructions.push(text);
        }
      }
    }
  }

  // If we couldn't find ingredients or instructions, try to extract from structured data
  if (ingredients.length === 0 && instructions.length === 0) {
    console.log('HTML parsing failed, trying structured data extraction');
    const structuredData = parseStructuredRecipe(html);
    if (structuredData) {
      console.log('Found structured data, using it instead');
      return structuredData;
    }
    throw new Error('Could not extract recipe data from this URL. Please try a different recipe website.');
  }

  console.log('Parsed ingredients:', ingredients);

  return {
    name,
    servings,
    ingredients: ingredients.length > 0 ? ingredients : [ { name: 'Ingredients not found', amount: 1, unit: '', imperial: '1' } as Ingredient ],
    instructions: instructions.length > 0 ? instructions : [ 'Instructions could not be extracted from this page. Please check the original recipe.' ] as string[],
    nutrition: {
      calories: 300,
      protein: 10,
      carbs: 40,
      fat: 12,
      fiber: 4,
      sodium: 350
    },
    summary: `Recipe parsed from ${url}. Some nutritional information is estimated.`
  };
}

function parseServings(yieldText?: string): number {
  if (!yieldText) return 4;
  
  console.log('Parsing servings from yield text:', yieldText);
  
  // Handle ranges like "4-6 servings" or "4 to 6 servings"
  const rangeMatch = yieldText.match(/(\d+)\s*[-–—]\s*(\d+)/);
  if (rangeMatch) {
    const lower = parseInt(rangeMatch[1]);
    const upper = parseInt(rangeMatch[2]);
    console.log(`Found serving range: ${lower}-${upper}, using lower value: ${lower}`);
    return lower;
  }
  
  // Handle "to" format like "4 to 6 servings"
  const toMatch = yieldText.match(/(\d+)\s+to\s+(\d+)/i);
  if (toMatch) {
    const lower = parseInt(toMatch[1]);
    const upper = parseInt(toMatch[2]);
    console.log(`Found serving range with "to": ${lower} to ${upper}, using lower value: ${lower}`);
    return lower;
  }
  
  // Extract single number
  const numberMatch = yieldText.match(/(\d+)/);
  if (numberMatch) {
    const servings = parseInt(numberMatch[1]);
    console.log(`Found single serving number: ${servings}`);
    return servings;
  }
  
  console.log('Could not parse servings, defaulting to 4');
  return 4;
}

function parseServingsFromHtml(html: string): number {
  console.log('Parsing servings from HTML');
  
  // Common patterns for servings in HTML
  const servingPatterns = [
    // WPRM specific
    /<span[^>]*class="[^"]*wprm-recipe-servings[^"]*"[^>]*>([^<]+)<\/span>/i,
    // Generic patterns
    /servings?[:\s]*(\d+(?:\s*[-–—]\s*\d+)?)/gi,
    /yield[:\s]*(\d+(?:\s*[-–—]\s*\d+)?)/gi,
    /makes[:\s]*(\d+(?:\s*[-–—]\s*\d+)?)/gi,
    /serves[:\s]*(\d+(?:\s*[-–—]\s*\d+)?)/gi,
    // Look for numbers followed by "servings"
    /(\d+(?:\s*[-–—]\s*\d+)?)\s*servings?/gi,
  ];
  
  for (const pattern of servingPatterns) {
    const match = html.match(pattern);
    if (match) {
      const servings = parseServings(match[1]);
      if (servings > 0) {
        console.log(`Found servings in HTML: ${match[1]} -> ${servings}`);
        return servings;
      }
    }
  }
  
  console.log('Could not find servings in HTML, defaulting to 4');
  return 4;
}

function parseAllrecipesIngredients(html: string): Ingredient[] {
  console.log('=== ALLRECIPES PARSER DEBUG ===');
  const ingredients: Ingredient[] = [];

  // First, try to find structured data (JSON-LD) which is most reliable for Allrecipes
  const jsonLdMatches = html.match(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gis);
  
  if (jsonLdMatches) {
    console.log('Found JSON-LD structured data, trying to extract ingredients...');
    for (const match of jsonLdMatches) {
      try {
        const jsonContent = match.replace(/<script[^>]*type="application\/ld\+json"[^>]*>|<\/script>/gi, '');
        const data = JSON.parse(jsonContent);
        
        // Handle both single objects and arrays
        const recipes = Array.isArray(data) ? data : [data];
        
        for (const item of recipes) {
          if (item['@type'] === 'Recipe' && item.recipeIngredient) {
            console.log('Found Recipe structured data with ingredients:', item.recipeIngredient.length);
            
            for (const ingredientText of item.recipeIngredient) {
              console.log('Processing structured ingredient:', ingredientText);
              const parsed = parseIngredient(ingredientText);
              console.log('Parsed result:', parsed);
              
              if (parsed.name && parsed.name.length > 2) {
                ingredients.push(parsed);
              }
            }
            
            if (ingredients.length > 0) {
              console.log('Successfully extracted', ingredients.length, 'ingredients from structured data');
              return ingredients;
            }
          }
        }
      } catch (e) {
        console.log('Failed to parse JSON-LD:', e);
        continue;
      }
    }
  }

  // Fallback to HTML parsing if structured data didn't work
  console.log('No structured data found, falling back to HTML parsing...');
  
  // Allrecipes specific patterns for ingredient extraction
  const patterns = [
    // Allrecipes uses specific class names for ingredients
    /<li[^>]*class="[^"]*ingredients-item[^"]*"[^>]*>([\s\S]*?)<\/li>/gi,
    /<li[^>]*class="[^"]*ingredient[^"]*"[^>]*>([\s\S]*?)<\/li>/gi,
    // Look for ingredients in spans with specific classes
    /<span[^>]*class="[^"]*ingredient[^"]*"[^>]*>([\s\S]*?)<\/span>/gi,
    // More generic patterns for Allrecipes
    /<li[^>]*class="[^"]*mntl-sc-block[^"]*"[^>]*>([\s\S]*?)<\/li>/gi,
    // Fallback: look for any list item containing measurement words
    /<li[^>]*>([^<]*(?:cup|tsp|tbsp|oz|lb|gram|ml|pound|ounce|teaspoon|tablespoon|stick|can|package|jar|bottle|egg|eggs)[^<]*)<\/li>/gi,
  ];

  console.log('Searching for Allrecipes ingredients using HTML patterns...');
  
  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(html)) !== null && ingredients.length < 20) {
      let ingredientText = match[1].trim();
      
      // Clean up HTML entities and tags
      ingredientText = ingredientText
        .replace(/<[^>]+>/g, ' ') // Remove HTML tags
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/\s+/g, ' ') // Normalize whitespace
        .trim();
      
      console.log('Extracted ingredient text:', ingredientText);
      
      if (ingredientText && ingredientText.length > 3 && !ingredientText.includes('<!--')) {
        // Skip if it's just a single measurement word
        const measurementWords = ['cup', 'cups', 'tsp', 'teaspoon', 'teaspoons', 'tbsp', 'tablespoon', 'tablespoons', 'oz', 'ounce', 'ounces', 'lb', 'pound', 'pounds'];
        if (measurementWords.some(word => ingredientText.toLowerCase() === word)) {
          console.log('Skipping single measurement word:', ingredientText);
          continue;
        }
        
        // Parse the ingredient using the working parseIngredient function
        const parsed = parseIngredient(ingredientText);
        console.log('Parsed result:', parsed);
        
        if (parsed.name && parsed.name.length > 2) {
          ingredients.push(parsed);
        }
      }
    }
  }

  console.log('Final ingredients count:', ingredients.length);
  return ingredients;
}

function parseGenericIngredients(html: string): Ingredient[] {
  console.log('Parsing generic ingredients');
  const ingredients: Ingredient[] = [];

  // Generic patterns for recipe sites
  const patterns = [
    // Look for ingredients in list items with specific classes
    /<li[^>]*class="[^"]*ingredients-item[^"]*"[^>]*>([\s\S]*?)<\/li>/gi,
    /<li[^>]*class="[^"]*ingredient[^"]*"[^>]*>([\s\S]*?)<\/li>/gi,
    // Look for ingredients in spans
    /<span[^>]*class="[^"]*ingredient[^"]*"[^>]*>([\s\S]*?)<\/span>/gi,
    // Look for any list item that contains measurement words
    /<li[^>]*>([^<]*(?:cup|tsp|tbsp|oz|lb|gram|ml|pound|ounce|teaspoon|tablespoon|stick|can|package|jar|bottle)[^<]*)<\/li>/gi,
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(html)) !== null && ingredients.length < 20) {
      let ingredientText = match[1].trim();
      
      // Clean up HTML
      ingredientText = ingredientText
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (ingredientText && ingredientText.length > 5) {
        const parsed = parseIngredient(ingredientText);
        if (parsed.name && parsed.name.length > 2) {
          ingredients.push(parsed);
        }
      }
    }
  }

  return ingredients;
}

function parseWPRMIngredients(html: string): Ingredient[] {
  console.log('Parsing WPRM ingredients');
  const ingredients: Ingredient[] = [];

  // Find all WPRM ingredient <li> elements
  const ingredientMatches = html.match(/<li[^>]*class="[^"]*wprm-recipe-ingredient[^"]*"[^>]*>([\s\S]*?)<\/li>/gis);

  if (ingredientMatches) {
    for (const li of ingredientMatches) {
      // Extract amount, unit, and name from spans
      const amountMatch = li.match(/<span[^>]*class="[^"]*wprm-recipe-ingredient-amount[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
      const unitMatch = li.match(/<span[^>]*class="[^"]*wprm-recipe-ingredient-unit[^"]*"[^>]*>([\s\S]*?)<\/span>/i);
      const nameMatch = li.match(/<span[^>]*class="[^"]*wprm-recipe-ingredient-name[^"]*"[^>]*>([\s\S]*?)<\/span>/i);

      const amount = amountMatch ? amountMatch[1].replace(/&#32;|&#160;|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() : '';
      const unit = unitMatch ? unitMatch[1].replace(/&#32;|&#160;|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() : '';
      let name = nameMatch ? nameMatch[1].replace(/&#32;|&#160;|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() : '';

      // If no name, fallback to stripping all HTML from li
      if (!name) {
        name = li.replace(/<[^>]+>/g, '').replace(/&#32;|&#160;|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
      }

      // Parse amount as number if possible
      let parsedAmount = 1;
      if (amount) {
        parsedAmount = parseFraction(amount);
      }

      // Use unit or guess
      const parsedUnit = unit || guessUnitFromIngredient(name);

      // Convert to metric if possible
      const converted = convertToMetric(parsedAmount, parsedUnit, name);

      ingredients.push({
        name,
        amount: converted.amount,
        unit: converted.unit,
        imperial: `${formatAmount(parsedAmount)} ${parsedUnit}`
      });
    }
  }

  // Fallback to previous logic if nothing found
  if (ingredients.length === 0) {
    // ... existing fallback code ...
    const containerMatch = html.match(/<div[^>]*class="[^"]*wprm-recipe-ingredients-container[^"]*"[^>]*>(.*?)<\/div>/gis);
    if (containerMatch) {
      const containerHtml = containerMatch[0];
      const liMatches = containerHtml.match(/<li[^>]*>(.*?)<\/li>/gis);
      if (liMatches) {
        for (const li of liMatches) {
          let ingredientText = li.replace(/<[^>]+>/g, '').trim();
          ingredientText = ingredientText.replace(/&#32;|&#160;|&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
          if (ingredientText && ingredientText.length > 3) {
            const parsed = parseIngredient(ingredientText);
            ingredients.push(parsed);
          }
        }
      }
    }
  }

  return ingredients;
}

function parseWPRMInstructions(html: string): string[] {
  console.log('Parsing WPRM instructions');
  const instructions: string[] = [];
  
  // WPRM uses specific class names for instructions
  // Look for wprm-recipe-instruction elements
  const instructionMatches = html.match(/<li[^>]*class="[^"]*wprm-recipe-instruction[^"]*"[^>]*>(.*?)<\/li>/gis);
  
  if (instructionMatches) {
    console.log(`Found ${instructionMatches.length} WPRM instruction elements`);
    
    for (const match of instructionMatches) {
      // Extract the text content from the instruction element, handling HTML entities
      let instructionText = match.replace(/<[^>]+>/g, '').trim();
      
      // Decode HTML entities
      instructionText = instructionText
        .replace(/&#32;/g, ' ')
        .replace(/&#160;/g, ' ')
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/\s+/g, ' ')
        .trim();
      
      if (instructionText && instructionText.length > 10) {
        console.log('WPRM instruction text:', instructionText);
        instructions.push(instructionText);
      }
    }
  }
  
  // If the above didn't work, try looking for the instruction container
  if (instructions.length === 0) {
    const containerMatch = html.match(/<div[^>]*class="[^"]*wprm-recipe-instructions-container[^"]*"[^>]*>(.*?)<\/div>/gis);
    
    if (containerMatch) {
      console.log('Found WPRM instruction container');
      const containerHtml = containerMatch[0];
      
      // Look for any list items within the container
      const liMatches = containerHtml.match(/<li[^>]*>(.*?)<\/li>/gis);
      
      if (liMatches) {
        for (const li of liMatches) {
          let instructionText = li.replace(/<[^>]+>/g, '').trim();
          
          // Decode HTML entities
          instructionText = instructionText
            .replace(/&#32;/g, ' ')
            .replace(/&#160;/g, ' ')
            .replace(/&nbsp;/g, ' ')
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/\s+/g, ' ')
            .trim();
          
          if (instructionText && instructionText.length > 10) {
            console.log('WPRM container instruction text:', instructionText);
            instructions.push(instructionText);
          }
        }
      }
    }
  }
  
  console.log(`Parsed ${instructions.length} WPRM instructions`);
  return instructions;
}

function parseIngredient(ingredientText: string): Ingredient {
  const text = ingredientText.trim();
  console.log('Parsing ingredient text:', text);
  
  // Clean up common HTML entities and extra whitespace
  const cleanText = text
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
  
  // SIMPLE OZ CONVERSION - Convert any number directly attached to "oz" to metric
  const ozConversion = cleanText.replace(/(\d+(?:\.\d+)?)\s*[-]?\s*oz\.?/gi, (match, number) => {
    const ozAmount = parseFloat(number);
    const grams = Math.round(ozAmount * 28.349523125);
    console.log(`Converting ${ozAmount} oz to ${grams} g`);
    return `${grams} g`;
  });
  
  if (ozConversion !== cleanText) {
    console.log(`OZ CONVERSION: "${cleanText}" → "${ozConversion}"`);
    return {
      name: ozConversion,
      amount: 0, // We don't need to track amount for display
      unit: '',
      imperial: cleanText
    };
  }
  
  // SIMPLE PACKAGING DETECTION - Check first before any other patterns
  const simplePackagingWords = ['jar', 'can', 'bottle', 'container', 'package', 'packet', 'box', 'bag', 'tub', 'carton'];
  const simpleImperialUnits = ['oz', 'ounce', 'ounces', 'lb', 'lbs', 'pound', 'pounds', 'fl oz', 'fluid ounce', 'fluid ounces'];
  
  const hasSimplePackaging = simplePackagingWords.some(word => cleanText.toLowerCase().includes(word));
  const hasSimpleImperial = simpleImperialUnits.some(unit => cleanText.toLowerCase().includes(unit));
  
  if (hasSimplePackaging && hasSimpleImperial) {
    console.log('SIMPLE PACKAGING DETECTED:', cleanText);
    
    // Try to extract the pattern: "1 32-oz. jar or homemade marinara sauce" or "1 14-oz. can fire-roasted diced tomatoes, drained"
    const match = cleanText.match(/^(\d+)\s+(\d+(?:\.\d+)?)\s*[-]?\s*(oz|ounces?|ounce|fl oz|fluid ounce|fluid ounces|fl ounce|fl ounces|lbs?|pounds?|pound|lb|qt|quart|quarts|pt|pint|pints|gallon|gallons|stick|sticks|in|inch|inches|"|"|″|″|″)\s*\.?\s*(.+)$/i);
    
    if (match) {
      const count = parseInt(match[1]);
      const unitAmount = parseFraction(match[2]);
      const unit = match[3].toLowerCase();
      const ingredientName = match[4].trim();
      
      // Convert the unit amount
      const converted = convertToMetric(unitAmount, unit, ingredientName);
      const roundedAmount = Math.round(converted.amount);
      const metricUnit = converted.unit;
      const output = `${count} ${roundedAmount} ${metricUnit} ${ingredientName}`;
      console.log(`SIMPLE PACKAGING FINAL OUTPUT: ${output}`);
      return {
        name: output,
        amount: count * roundedAmount,
        unit: metricUnit,
        imperial: `${count} ${unitAmount} ${unit} ${ingredientName}`
      };
    }
  }
  
  // Check for "to taste" ingredients first - keep as is
  if (cleanText.match(/\b(to taste|taste|season)\b/i) || 
      cleanText.match(/\b(salt and pepper|pepper and salt)\b/i)) {
    console.log('Found "to taste" ingredient:', cleanText);
    return {
      name: cleanText,
      amount: 0,
      unit: 'to taste',
      imperial: 'to taste'
    };
  }

  // Check for seasoning/spice ingredients without quantities - keep as is
  const seasoningKeywords = [
    'seasoning', 'spice', 'powder', 'herbs?', 'dried', 'fresh',
    'paprika', 'oregano', 'basil', 'thyme', 'rosemary', 'parsley',
    'cumin', 'coriander', 'cardamom', 'cinnamon', 'nutmeg',
    'pepper', 'salt', 'kosher salt', 'sea salt', 'garlic powder', 'onion powder',
    'cajun', 'italian', 'mexican', 'curry', 'chili powder',
    'bay leaves?', 'vanilla', 'extract'
  ];
  
  const isLikelySeasoning = seasoningKeywords.some(keyword => 
    cleanText.toLowerCase().match(new RegExp(`\\b${keyword}\\b`, 'i'))
  );

  // Enhanced patterns for better ingredient matching - including all imperial units
  const patterns = [
    // Allrecipes specific pattern - often has ingredients like "2 1/4 cups all-purpose flour"
    /^(\d+(?:\/\d+)?(?:\.\d+)?)\s+(\d+\/\d+)\s+(cups?|cup|c\.|tsp|teaspoons?|teaspoon|tbsp|tablespoons?|tablespoon|tbsp\.|oz|ounces?|ounce|fl oz|fluid ounce|fluid ounces|fl ounce|fl ounces|lbs?|pounds?|pound|lb|qt|quart|quarts|pt|pint|pints|gallon|gallons|stick|sticks|in|inch|inches|"|"|″|″|grams?|gram|g|ml|milliliter|milliliters|liter|liters|l|dl|deciliter|deciliters)\s+(.+)/i,
    
    // Allrecipes mixed fraction pattern - "1 1/2 cups flour"
    /^(\d+)\s+(\d+\/\d+)\s+(cups?|cup|c\.|tsp|teaspoons?|teaspoon|tbsp|tablespoons?|tablespoon|tbsp\.|oz|ounces?|ounce|fl oz|fluid ounce|fluid ounces|fl ounce|fl ounces|lbs?|pounds?|pound|lb|qt|quart|quarts|pt|pint|pints|gallon|gallons|stick|sticks|in|inch|inches|"|"|″|″|grams?|gram|g|ml|milliliter|milliliters|liter|liters|l|dl|deciliter|deciliters)\s+(.+)/i,
    // Parenthetical quantities (e.g., "1 (15 oz) can tomatoes")
    /^(\d+(?:[/.]\d+)?)\s*\(([^)]+)\)\s*(.+)$/i,
    
    // Packaging with imperial units (e.g., "1 32-oz. jar marinara sauce", "2 16-oz cans tomatoes")
    /^(\d+)\s+(\d+(?:\.\d+)?)\s*[-]?\s*(oz|ounces?|ounce|fl oz|fluid ounce|fluid ounces|fl ounce|fl ounces|lbs?|pounds?|pound|lb|qt|quart|quarts|pt|pint|pints|gallon|gallons|stick|sticks|in|inch|inches|"|"|″|″)\s*\.\s+(jar|can|bottle|container|package|packet|box|bag|tub|carton)\s+(.+)/i,
    
    // Number + number-unit combination (e.g., "4 8-oz chicken breasts", "2 12-ounce cans")
    /^(\d+)\s+(\d+(?:\.\d+)?)\s*[-]?\s*(oz|ounces?|ounce|fl oz|fluid ounce|fluid ounces|fl ounce|fl ounces|lbs?|pounds?|pound|lb|qt|quart|quarts|pt|pint|pints|gallon|gallons|stick|sticks|in|inch|inches|"|"|″|″|grams?|gram|g|ml|milliliter|milliliters|liter|liters|l|dl|deciliter|deciliters)\s*\.?\s+(.+)/i,
    
    // Imperial units with period (e.g., "16 oz. frozen vegetable dumplings", "1 lb. small tomatoes", "1 1/2 lb. chicken tenders")
    /^(\d+(?:\/\d+)?(?:\.\d+)?)\s+(oz|ounces?|ounce|fl oz|fluid ounce|fluid ounces|fl ounce|fl ounces|lbs?|pounds?|pound|lb|qt|quart|quarts|pt|pint|pints|gallon|gallons|stick|sticks|in|inch|inches|"|"|″|″)\s*\.\s*(.+)/i,
    
    // Imperial units without period (e.g., "16 oz frozen vegetable dumplings", "1 lb small tomatoes", "1 1/2 lb chicken tenders")
    /^(\d+(?:\/\d+)?(?:\.\d+)?)\s+(oz|ounces?|ounce|fl oz|fluid ounce|fluid ounces|fl ounce|fl ounces|lbs?|pounds?|pound|lb|qt|quart|quarts|pt|pint|pints|gallon|gallons|stick|sticks|in|inch|inches|"|"|″|″)\s+(.+)/i,
    
    // Mixed fractions with imperial units (e.g., "1 1/2 lb chicken", "2 1/4 cups flour")
    /^(\d+)\s+(\d+\/\d+)\s+(oz|ounces?|ounce|fl oz|fluid ounce|fluid ounces|fl ounce|fl ounces|lbs?|pounds?|pound|lb|qt|quart|quarts|pt|pint|pints|gallon|gallons|stick|sticks|in|inch|inches|"|"|″|″|cups?|cup|c\.|tsp|teaspoons?|teaspoon|tbsp|tablespoons?|tablespoon|tbsp\.)\s+(.+)/i,
    
    // Fraction + unit + ingredient (e.g., "1/2 cup flour", "1/2 c. flour") - EXCLUDING imperial units
    /^(\d+(?:\/\d+)?(?:\.\d+)?)\s+(cups?|cup|c\.|tsp|teaspoons?|teaspoon|tbsp|tablespoons?|tablespoon|tbsp\.|grams?|gram|g|ml|milliliter|milliliters|liter|liters|l|dl|deciliter|deciliters|cloves?|clove|pieces?|piece|pinch|pinches|dash|dashes|cans?|packages?|packets?|bottles?|jars?|containers?)\s+(.+)/i,
    
    // Number + unit + ingredient (e.g., "2 tablespoons olive oil", "2 tbsp. olive oil") - EXCLUDING imperial units
    /^(\d+(?:\.\d+)?)\s+(cups?|cup|c\.|tsp|teaspoons?|teaspoon|tbsp|tablespoons?|tablespoon|tbsp\.|grams?|gram|g|ml|milliliter|milliliters|liter|liters|l|dl|deciliter|deciliters|cloves?|clove|pieces?|piece|pinch|pinches|dash|dashes|cans?|packages?|packets?|bottles?|jars?|containers?)\s+(.+)/i,
    
    // Just number + ingredient (e.g., "2 large eggs")
    /^(\d+(?:\.\d+)?)\s+(.+)/i,
    
    // Fraction only + ingredient (e.g., "1/2 onion")
    /^(\d+\/\d+)\s+(.+)/i,
    
    // Small amounts (pinch, dash) without numbers - keep as is
    /^(pinch|dash|few|some)\s+(of\s+)?(.+)/i,
    
    // Handle "1 package" or "1 can" style ingredients
    /^(\d+)\s+(package|can|jar|bottle|container|stick)\s+(.+)/i,
    
    // Handle "1 large" or "1 medium" style ingredients
    /^(\d+)\s+(large|medium|small|extra\s+large)\s+(.+)/i,
  ];
  
  for (let i = 0; i < patterns.length; i++) {
    const pattern = patterns[i];
    const match = cleanText.match(pattern);
    if (match) {
      console.log(`Pattern ${i} matched: "${cleanText}" → ${match.join(' | ')}`);
      let amount, unit, name;
      
      if (match.length === 6 && pattern.source.includes('Packaging with imperial units')) {
        // Handle "1 32-oz. jar marinara sauce" style ingredients
        const count = parseInt(match[1]); // First number (1)
        const unitAmount = parseFraction(match[2]); // Second number (32)
        const unit = match[3].toLowerCase(); // Unit (oz)
        const container = match[4]; // Container type (jar)
        const ingredientName = match[5].trim(); // Ingredient name (marinara sauce)
        
        // Convert the unit amount (this is the volume/weight of the package contents)
        const converted = convertToMetric(unitAmount, unit, ingredientName);
        
        console.log(`Matched packaging with imperial: ${count} ${unitAmount} ${unit} ${container} ${ingredientName} → ${count} ${converted.amount} ${converted.unit} ${container} ${ingredientName}`);
        
        return {
          name: `${formatAmount(count)} ${converted.amount} ${converted.unit} ${container} ${ingredientName}`.replace(/  +/g, ' ').trim(),
          amount: count * converted.amount,
          unit: converted.unit,
          imperial: `${count} ${unitAmount} ${unit} ${container} ${ingredientName}`
        };
      } else if (match.length === 5 && pattern.source.includes('Number + number-unit combination')) {
        // Handle "4 8-oz chicken breasts" style ingredients
        const count = parseInt(match[1]); // First number (4)
        const unitAmount = parseFraction(match[2]); // Second number (8)
        const unit = match[3].toLowerCase(); // Unit (oz)
        const name = match[4].trim(); // Ingredient name
        
        // Check if this is a packaging description (e.g., "16-oz. jar marinara sauce", "8-oz can tomatoes", "32-oz. jar or homemade marinara sauce")
        const packagingWords = ['jar', 'can', 'bottle', 'container', 'package', 'packet', 'box', 'bag', 'tub', 'carton'];
        const isPackaging = packagingWords.some(word => name.toLowerCase().includes(word));
        
        if (isPackaging) {
          // Convert the unit amount (this is the volume/weight of the package contents)
          const converted = convertToMetric(unitAmount, unit, name);
          
          console.log(`Matched packaging: ${count} ${unitAmount} ${unit} ${name} → ${count} ${converted.amount} ${converted.unit} ${name}`);
          
          return {
            name: `${formatAmount(count)} ${converted.amount} ${converted.unit} ${name}`.replace(/  +/g, ' ').trim(),
            amount: count * converted.amount,
            unit: converted.unit,
            imperial: `${count} ${unitAmount} ${unit} ${name}`
          };
        } else {
          // This might be a fraction case (e.g., "1 1/2 lb chicken" = 1.5 lb)
          // Check if the second number could be a fraction
          if (match[2].includes('/')) {
            // This is likely a fraction case, not a packaging case
            // Reconstruct the original text and let it be handled by the fraction patterns
            const reconstructedText = `${match[1]} ${match[2]} ${match[3]} ${match[4]}`;
            console.log(`Reconstructing fraction case: ${reconstructedText}`);
            // Continue to next pattern by returning null
            continue;
          }
          
          // Regular number-unit combination (e.g., "4 8-oz chicken breasts")
          const converted = convertToMetric(unitAmount, unit, name);
          const roundedAmount = Math.round(converted.amount);
          const metricUnit = converted.unit;
          const output = `${count} ${roundedAmount} ${metricUnit} ${name}`;
          
          console.log(`Matched number-unit combo: ${count} ${unitAmount} ${unit} ${name} → ${output}`);
          
          return {
            name: `${formatAmount(count)} ${roundedAmount} ${metricUnit} ${name}`.replace(/  +/g, ' ').trim(),
            amount: count * roundedAmount,
            unit: metricUnit,
            imperial: `${count} ${unitAmount} ${unit} ${name}`
          };
        }
      } else if (match.length === 4 && pattern.source.includes('Imperial units with period')) {
        // Handle "16 oz. frozen vegetable dumplings" style ingredients
        amount = parseFraction(match[1]);
        unit = match[2].toLowerCase();
        name = match[3].trim();
        
        // Convert to metric!
        const converted = convertToMetric(amount, unit, name);
        return {
          name: `${formatAmount(amount)} ${unit} ${name}`.replace(/  +/g, ' ').trim(),
          amount: converted.amount,
          unit: converted.unit,
          imperial: `${formatAmount(amount)} ${unit}`
        };
      } else if (match.length === 5 && pattern.source.includes('Mixed fractions with imperial units')) {
        // Handle "1 1/2 lb chicken" style ingredients
        const whole = parseInt(match[1]); // First number (1)
        const fraction = match[2]; // Fraction (1/2)
        const unit = match[3].toLowerCase(); // Unit (lb)
        const name = match[4].trim(); // Ingredient name
        
        // Parse the mixed fraction
        const fractionValue = parseFraction(fraction);
        const totalAmount = whole + fractionValue; // 1 + 0.5 = 1.5
        
        // Convert to metric
        const converted = convertToMetric(totalAmount, unit, name);
        
        console.log(`Matched mixed fraction: ${whole} ${fraction} ${unit} ${name} → ${converted.amount} ${converted.unit} ${name}`);
        
        return {
          name: `${formatAmount(totalAmount)} ${unit} ${name}`.replace(/  +/g, ' ').trim(),
          amount: converted.amount,
          unit: converted.unit,
          imperial: `${whole} ${fraction} ${unit}`
        };
      } else if (match.length === 5 && pattern.source.includes('Allrecipes specific pattern')) {
        // Handle "2 1/4 cups all-purpose flour" style ingredients
        const whole = parseFraction(match[1]); // First number (2)
        const fraction = match[2]; // Fraction (1/4)
        const unit = match[3].toLowerCase(); // Unit (cups)
        const name = match[4].trim(); // Ingredient name
        
        // Parse the fraction and add to whole number
        const fractionValue = parseFraction(fraction);
        const totalAmount = whole + fractionValue; // 2 + 0.25 = 2.25
        
        // Convert to metric
        const converted = convertToMetric(totalAmount, unit, name);
        
        console.log(`Matched Allrecipes pattern: ${whole} ${fraction} ${unit} ${name} → ${converted.amount} ${converted.unit} ${name}`);
        
        return {
          name: `${formatAmount(totalAmount)} ${unit} ${name}`.replace(/  +/g, ' ').trim(),
          amount: converted.amount,
          unit: converted.unit,
          imperial: `${whole} ${fraction} ${unit}`
        };
      } else if (match.length === 5 && pattern.source.includes('Allrecipes mixed fraction pattern')) {
        // Handle "1 1/2 cups flour" style ingredients
        const whole = parseInt(match[1]); // First number (1)
        const fraction = match[2]; // Fraction (1/2)
        const unit = match[3].toLowerCase(); // Unit (cups)
        const name = match[4].trim(); // Ingredient name
        
        // Parse the mixed fraction
        const fractionValue = parseFraction(fraction);
        const totalAmount = whole + fractionValue; // 1 + 0.5 = 1.5
        
        // Convert to metric
        const converted = convertToMetric(totalAmount, unit, name);
        
        console.log(`Matched Allrecipes mixed fraction: ${whole} ${fraction} ${unit} ${name} → ${converted.amount} ${converted.unit} ${name}`);
        
        return {
          name: `${formatAmount(totalAmount)} ${unit} ${name}`.replace(/  +/g, ' ').trim(),
          amount: converted.amount,
          unit: converted.unit,
          imperial: `${whole} ${fraction} ${unit}`
        };
      } else if (match.length === 4 && pattern.source.includes('Imperial units without period')) {
        // Handle "16 oz frozen vegetable dumplings" style ingredients
        amount = parseFraction(match[1]);
        unit = match[2].toLowerCase();
        name = match[3].trim();
        
        // Convert to metric!
        const converted = convertToMetric(amount, unit, name);
        return {
          name: `${formatAmount(amount)} ${unit} ${name}`.replace(/  +/g, ' ').trim(),
          amount: converted.amount,
          unit: converted.unit,
          imperial: `${formatAmount(amount)} ${unit}`
        };
      } else if (match.length === 4 && pattern.source.includes('pinch|dash')) {
        // Handle "pinch of salt" style ingredients - keep as is
        amount = 0;
        unit = match[1].toLowerCase();
        name = match[3].trim();
        
        console.log(`Matched small amount: ${match[1]} ${name} → ${amount} ${unit}`);
        
        return {
          name: name,
          amount: amount,
          unit: unit,
          imperial: `${match[1]} ${name}`
        };
      } else if (match.length === 4) {
        // Has explicit unit
        amount = parseFraction(match[1]);
        unit = match[2].toLowerCase();
        name = match[3].trim();
      } else if (match.length === 3) {
        // No explicit unit, just number + ingredient
        amount = parseFraction(match[1]);
        name = match[2].trim();
        // Guess unit based on ingredient name (could be empty for countable items)
        unit = guessUnitFromIngredient(name);
      }
      
      if (amount !== undefined && name) {
        // Convert units to metric
        const converted = convertToMetric(amount, unit, name);
        
        console.log(`Matched: ${amount} ${unit} ${name} → ${converted.amount} ${converted.unit} ${name}`);
        
        return {
          name: `${formatAmount(amount)} ${unit} ${name}`.replace(/  +/g, ' ').trim(),
          amount: converted.amount,
          unit: converted.unit,
          imperial: `${formatAmount(amount)} ${unit}`
        };
      }
    }
  }
  
  // Check for range amounts (e.g., "2-3 cloves garlic", "1 to 2 cups flour")
  const rangeMatch = cleanText.match(/^(\d+(?:\.\d+)?)\s*[-–—to]\s*(\d+(?:\.\d+)?)\s+(cups?|cup|c\.|tsp|teaspoons?|teaspoon|tbsp|tablespoons?|tablespoon|tbsp\.|oz|ounces?|ounce|fl oz|fluid ounce|fluid ounces|fl ounce|fl ounces|lbs?|pounds?|pound|lb|qt|quart|quarts|pt|pint|pints|gallon|gallons|stick|sticks|in|inch|inches|"|"|″|″|grams?|gram|g|ml|milliliter|milliliters|liter|liters|l|dl|deciliter|deciliters|cloves?|clove|pieces?|piece)\s+(.+)/i);
  if (rangeMatch) {
    const minAmount = parseFloat(rangeMatch[1]);
    const maxAmount = parseFloat(rangeMatch[2]);
    const avgAmount = (minAmount + maxAmount) / 2;
    const unit = rangeMatch[3].toLowerCase();
    const name = rangeMatch[4].trim();
    
    const converted = convertToMetric(avgAmount, unit, name);
    
    console.log(`Matched range: ${minAmount}-${maxAmount} ${unit} ${name} → ${converted.amount} ${converted.unit}`);
    
    return {
      name: name,
      amount: converted.amount,
      unit: converted.unit,
      imperial: `${minAmount}-${maxAmount} ${unit}`
    };
  }
  
  // If no pattern matches, treat as a whole ingredient (e.g., "kosher salt", "fresh herbs")
  console.log('No pattern matched, treating as whole ingredient:', cleanText);
  
  // Special fallback for packaging cases that didn't match any pattern
  const packagingWords = ['jar', 'can', 'bottle', 'container', 'package', 'packet', 'box', 'bag', 'tub', 'carton'];
  const imperialUnits = ['oz', 'ounce', 'ounces', 'lb', 'lbs', 'pound', 'pounds', 'fl oz', 'fluid ounce', 'fluid ounces'];
  
  const hasPackaging = packagingWords.some(word => cleanText.toLowerCase().includes(word));
  const hasImperial = imperialUnits.some(unit => cleanText.toLowerCase().includes(unit));
  
  if (hasPackaging && hasImperial) {
    // Try to extract numbers and units manually
    const numberMatch = cleanText.match(/(\d+)\s+(\d+(?:\.\d+)?)\s*[-]?\s*(oz|ounces?|ounce|fl oz|fluid ounce|fluid ounces|fl ounce|fl ounces|lbs?|pounds?|pound|lb|qt|quart|quarts|pt|pint|pints|gallon|gallons|stick|sticks|in|inch|inches|"|"|″|″)\s*\.?\s*(.+)/i);
    
    if (numberMatch) {
      const count = parseInt(numberMatch[1]);
      const unitAmount = parseFraction(numberMatch[2]);
      const unit = numberMatch[3].toLowerCase();
      const ingredientName = numberMatch[4].trim();
      
      // Convert the unit amount
      const converted = convertToMetric(unitAmount, unit, ingredientName);
      const roundedAmount = Math.round(converted.amount);
      const metricUnit = converted.unit;
      const output = `${count} ${roundedAmount} ${metricUnit} ${ingredientName}`;
      console.log(`FALLBACK PACKAGING FINAL OUTPUT: ${output}`);
      return {
        name: output,
        amount: count * roundedAmount,
        unit: metricUnit,
        imperial: `${count} ${unitAmount} ${unit} ${ingredientName}`
      };
    }
  }
  
  // For ingredients without amounts, don't show "0" - just show the ingredient name
  if (isLikelySeasoning || cleanText.length < 50) { // Likely a seasoning or simple ingredient
    return {
      name: cleanText,
      amount: 0,
      unit: '',
      imperial: cleanText
    };
  }
  
  // For longer text that might be instructions or descriptions, try to extract a meaningful name
  return {
    name: cleanText,
    amount: 0,
    unit: '',
    imperial: cleanText
  };
}

// Helper function to guess unit based on ingredient name - simplified to return empty string
function guessUnitFromIngredient(ingredientText: string): string {
  // No unit guessing - return empty string to keep original format
  return '';
}

function parseFraction(str: string): number {
  // Handle mixed fractions like "1 1/2" -> 1.5
  if (str.includes(' ') && str.includes('/')) {
    const parts = str.split(' ');
    const whole = parseFloat(parts[0]);
    const fraction = parts[1];
    if (fraction.includes('/')) {
      const [numerator, denominator] = fraction.split('/').map(Number);
      return whole + (numerator / denominator);
    }
  }
  
  // Handle simple fractions like "1/2" -> 0.5
  if (str.includes('/')) {
    const [numerator, denominator] = str.split('/').map(Number);
    return numerator / denominator;
  }
  
  return parseFloat(str);
}

function formatAmount(amount: number): string {
  if (amount % 1 === 0) {
    return amount.toString();
  }
  return amount.toFixed(2).replace(/\.?0+$/, '');
}

function convertToMetric(amount: number, unit: string, ingredientName?: string) {
  const unitLower = unit.toLowerCase();

  // No conversions for empty units or small amounts
  if (unitLower === '') {
    return { amount: Math.round(amount * 100) / 100, unit: '' };
  }

  // Keep small amounts and seasonings as-is
  if (unitLower.match(/^(pinch|pinches|dash|dashes|to taste)$/)) {
    return { amount: 0, unit: 'to taste' };
  }

  // Keep cups as-is
  if (unitLower.match(/^(cup|cups|c\.)$/)) {
    return { amount: Math.round(amount * 100) / 100, unit: 'cup' };
  }

  // Keep metric units as-is
  if (unitLower.match(/^(gram|grams|g|ml|milliliter|milliliters|liter|liters|l|dl|deciliter|deciliters)$/)) {
    return { amount: Math.round(amount * 100) / 100, unit: unit };
  }

  // Convert imperial units to metric
  let convertedAmount = amount;
  let convertedUnit = unit;

  // Fluid ounces to ml
  if (unitLower.match(/^(fl oz|fluid ounce|fluid ounces|fl ounce|fl ounces)$/)) {
    convertedAmount = amount * 29.5735; // 1 fl oz = 29.5735 ml
    convertedUnit = 'ml';
  }
  // Ounces to grams
  else if (unitLower.match(/^(oz|ounce|ounces)$/)) {
    convertedAmount = amount * 28.349523125;
    convertedUnit = 'g';
  }
  // Pounds to grams/kilograms
  else if (unitLower.match(/^(lb|lbs|pound|pounds)$/)) {
    if (amount >= 1) {
      convertedAmount = amount * 0.453592; // Convert to kg
      convertedUnit = 'kg';
    } else {
      convertedAmount = amount * 453.592; // Convert to g
      convertedUnit = 'g';
    }
  }
  // Quarts to liters
  else if (unitLower.match(/^(qt|quart|quarts)$/)) {
    convertedAmount = amount * 0.946352956;
    convertedUnit = 'L';
  }
  // Pints to dl
  else if (unitLower.match(/^(pt|pint|pints)$/)) {
    convertedAmount = amount * 4.73176473;
    convertedUnit = 'dl';
  }
  // Inches to cm
  else if (unitLower.match(/^(in|inch|inches|"|"|″|″)$/)) {
    convertedAmount = amount * 2.54;
    convertedUnit = 'cm';
  }
  // Sticks of butter to grams
  else if (unitLower.match(/^(stick|sticks)$/)) {
    convertedAmount = amount * 113.39809;
    convertedUnit = 'g';
  }
  // Gallons to liters
  else if (unitLower.match(/^(gallon|gallons)$/)) {
    convertedAmount = amount * 3.78541;
    convertedUnit = 'L';
  }
  // Fahrenheit to Celsius (for temperature)
  else if (unitLower.match(/^(f|fahrenheit|°f|ºf|˚f|◦f|degree|degrees)$/)) {
    convertedAmount = (amount - 32) / 1.8;
    convertedUnit = '°C';
  }

  // Round to 2 decimal places for better readability
  convertedAmount = Math.round(convertedAmount * 100) / 100;

  return { amount: convertedAmount, unit: convertedUnit };
}
