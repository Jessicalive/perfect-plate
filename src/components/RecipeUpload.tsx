import { useState, memo } from 'react';
import { Loader2, ArrowRight } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Recipe } from '@/types/recipe';

interface RecipeUploadProps {
  onRecipeAnalyzed: (recipe: Recipe) => void;
  onLoadingChange?: (loading: boolean) => void;
}

const RecipeUpload = memo(({ onRecipeAnalyzed, onLoadingChange }: RecipeUploadProps) => {
  const [url, setUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const analyzeRecipe = async (data: string) => {
    setIsAnalyzing(true);
    onLoadingChange?.(true);
    
    try {
      const { data: result, error } = await supabase.functions.invoke('parse-recipe', {
        body: {
          url: data,
          type: 'url'
        }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw new Error(error.message || 'Failed to parse recipe');
      }

      if (!result) {
        console.error('No result returned from function');
        throw new Error('No recipe data returned');
      }

      if (result.error) {
        console.error('Function returned error:', result.error);
        throw new Error(result.error);
      }

      // Validate the result structure
      if (!result.name || !result.ingredients || !result.instructions) {
        console.error('Invalid recipe structure:', result);
        throw new Error('Invalid recipe data structure returned');
      }

      onRecipeAnalyzed(result);
      
    } catch (error) {
      console.error('Error analyzing recipe:', error);
    } finally {
      setIsAnalyzing(false);
      onLoadingChange?.(false);
    }
  };

  const handleUrlSubmit = async () => {
    if (url.trim()) {
      await analyzeRecipe(url.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && url.trim() && !isAnalyzing) {
      handleUrlSubmit();
    }
  };



  return (
    <div className="space-y-8">
      <div className="flex gap-4">
        <Input
          placeholder="https://example.com/recipe"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyPress={handleKeyPress}
          disabled={isAnalyzing}
          className="flex-1"
        />
        <Button 
          onClick={handleUrlSubmit} 
          disabled={!url.trim() || isAnalyzing}
          size="default"
          className="relative group"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Adding...
            </>
          ) : (
            <>
              Search Recipe
              <ArrowRight className="ml-2 w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
});

export default RecipeUpload;
