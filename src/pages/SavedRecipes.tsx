import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, Heart, Grid3X3, List, Folder as FolderIcon, Bookmark, Utensils, Cookie, BookOpen, Pizza, Beef, Carrot, ChefHat, Coffee, Croissant, Drumstick, Fish, Leaf, Wheat, Wine } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { SavedRecipe, RecipeFolder } from '@/types/recipe';
import { getUsedLabels } from '@/utils/labelUtils';
import LabelFilter from '@/components/LabelFilter';
import { calculateNutritionFromIngredients, parseIngredientAmount } from '@/utils/nutritionUtils';
import { RecipeCardGridSkeleton } from '@/components/RecipeCardSkeleton';
import FolderCard from '@/components/FolderCard';
import { getAllFolders, getRecipesInFolder, getAllRecipes, addRecipeToFolder, removeRecipeFromFolder, deleteRecipe, updateFolder, deleteFolder } from '@/utils/recipeUtils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { createFolder } from '@/utils/recipeUtils';
import { useIsMobile } from '@/hooks/use-mobile';
import { useAuth } from '@/contexts/AuthContext';

const AVAILABLE_ICONS = [
  { id: 'heart', icon: Heart, label: 'Heart' },
  { id: 'utensils', icon: Utensils, label: 'Utensils' },
  { id: 'cookie', icon: Cookie, label: 'Cookie' },
  { id: 'book-open', icon: BookOpen, label: 'Book' },
  { id: 'pizza', icon: Pizza, label: 'Pizza' },
  { id: 'folder', icon: FolderIcon, label: 'Folder' },
  { id: 'beef', icon: Beef, label: 'Beef' },
  { id: 'bookmark', icon: Bookmark, label: 'Bookmark' },
  { id: 'carrot', icon: Carrot, label: 'Carrot' },
  { id: 'chef-hat', icon: ChefHat, label: 'Chef Hat' },
  { id: 'coffee', icon: Coffee, label: 'Coffee' },
  { id: 'croissant', icon: Croissant, label: 'Croissant' },
  { id: 'drumstick', icon: Drumstick, label: 'Drumstick' },
  { id: 'fish', icon: Fish, label: 'Fish' },
  { id: 'leaf', icon: Leaf, label: 'Leaf' },
  { id: 'wheat', icon: Wheat, label: 'Wheat' },
  { id: 'wine', icon: Wine, label: 'Wine' },
];

function getFolderIconComponent(iconId) {
  const iconData = AVAILABLE_ICONS.find(icon => icon.id === iconId);
  return iconData ? iconData.icon : FolderIcon;
}

function getFolderIconColor(iconId) {
  if (iconId === 'heart') return 'text-custom-red';
  return 'text-foreground';
}

const SavedRecipes = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [folders, setFolders] = useState([]);
  const [allRecipes, setAllRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [draggedRecipeId, setDraggedRecipeId] = useState<string | null>(null);
  const [dropTargetRecipeId, setDropTargetRecipeId] = useState<string | null>(null);
  const [showFolderDialog, setShowFolderDialog] = useState(false);
  const [newFolderName, setNewFolderName] = useState('New Folder');
  const [folderDragTargetId, setFolderDragTargetId] = useState<string | null>(null);
  const [pendingFolderRecipeIds, setPendingFolderRecipeIds] = useState<[string, string] | null>(null);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // Mobile touch drag state
  const [touchDraggingRecipeId, setTouchDraggingRecipeId] = useState<string | null>(null);
  const [touchDragOverFolderId, setTouchDragOverFolderId] = useState<string | null>(null);

  // Touch event handlers for recipe cards
  const handleRecipeTouchStart = (recipeId: string) => (e: React.TouchEvent) => {
    if (!isMobile) return;
    setTouchDraggingRecipeId(recipeId);
  };

  const handleRecipeTouchMove = (recipeId: string) => (e: React.TouchEvent) => {
    if (!isMobile || !touchDraggingRecipeId) return;
    const touch = e.touches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    // Find folder card under finger
    const folderCard = target && (target as HTMLElement).closest('[data-folder-id]');
    if (folderCard) {
      setTouchDragOverFolderId(folderCard.getAttribute('data-folder-id'));
    } else {
      setTouchDragOverFolderId(null);
    }
  };

  const handleRecipeTouchEnd = (recipeId: string) => (e: React.TouchEvent) => {
    if (!isMobile || !touchDraggingRecipeId) return;
    const touch = e.changedTouches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    const folderCard = target && (target as HTMLElement).closest('[data-folder-id]');
    if (folderCard) {
      const folderId = folderCard.getAttribute('data-folder-id');
      if (folderId) {
        addRecipeToFolder(recipeId, folderId, user?.id);
        setFolders(getAllFolders(user?.id));
        setAllRecipes(getAllRecipes(user?.id));
      }
    }
    setTouchDraggingRecipeId(null);
    setTouchDragOverFolderId(null);
  };

  useEffect(() => {
    setFolders(getAllFolders(user?.id));
    setAllRecipes(getAllRecipes(user?.id));
    setIsLoading(false);
    // Debug: print localStorage and state
    console.log('localStorage.savedRecipesData:', localStorage.getItem(`savedRecipesData_${user?.id}`));
    console.log('allRecipes:', getAllRecipes(user?.id));
    console.log('folders:', getAllFolders(user?.id));
  }, [user?.id]);

  // Listen for changes in saved recipes
  useEffect(() => {
    const handleSavedRecipesChange = (event: CustomEvent) => {
      // Only refresh if the event is for the current user or no user is specified
      if (!event.detail?.userId || event.detail.userId === user?.id) {
        setFolders(getAllFolders(user?.id));
        setAllRecipes(getAllRecipes(user?.id));
        // Debug: print localStorage and state on change
        console.log('localStorage.savedRecipesData:', localStorage.getItem(`savedRecipesData_${user?.id}`));
        console.log('allRecipes:', getAllRecipes(user?.id));
        console.log('folders:', getAllFolders(user?.id));
      }
    };
    window.addEventListener('savedRecipesChanged', handleSavedRecipesChange as EventListener);
    return () => {
      window.removeEventListener('savedRecipesChanged', handleSavedRecipesChange as EventListener);
    };
  }, [user?.id]);

  // Get folder from query param
  const params = new URLSearchParams(location.search);
  const selectedFolderId = params.get('folder');
  const selectedFolder = folders.find(f => f.id === selectedFolderId);
  const folderRecipes = selectedFolder ? getRecipesInFolder(selectedFolder.id, user?.id) : [];

  // Get recipes not in any folder
  const folderRecipeIds = folders.flatMap(f => f.recipeIds);
  const ungroupedRecipes = allRecipes.filter(r => !folderRecipeIds.includes(r.id));
  // Debug: print ungrouped recipes
  console.log('ungroupedRecipes:', ungroupedRecipes);

  // Breadcrumbs
  const breadcrumbs = [
    { label: 'Saved Recipes', to: '/saved' },
  ];
  if (selectedFolder) {
    breadcrumbs.push({ label: selectedFolder.name, to: `/saved?folder=${selectedFolder.id}` });
  }

  // Handler for starting a drag
  const handleDragStart = (recipeId: string) => {
    setDraggedRecipeId(recipeId);
  };

  // Handler for drag over
  const handleDragOver = (e: React.DragEvent, recipeId: string) => {
    e.preventDefault();
    setDropTargetRecipeId(recipeId);
  };

  // Handler for drop
  const handleDrop = (e: React.DragEvent, recipeId: string) => {
    e.preventDefault();
    if (draggedRecipeId && draggedRecipeId !== recipeId) {
      setPendingFolderRecipeIds([draggedRecipeId, recipeId]);
      setShowFolderDialog(true);
    }
  };

  // Handler for creating the folder
  const handleCreateFolder = () => {
    if (pendingFolderRecipeIds && newFolderName.trim()) {
      createFolder(newFolderName, pendingFolderRecipeIds, user?.id);
      setShowFolderDialog(false);
      setDraggedRecipeId(null);
      setDropTargetRecipeId(null);
      setPendingFolderRecipeIds(null);
      setNewFolderName('New Folder');
      setFolders(getAllFolders(user?.id));
      setAllRecipes(getAllRecipes(user?.id));
    } else {
      toast({
        title: 'Error',
        description: 'Drag two recipes to create a folder.',
        variant: 'destructive',
      });
    }
  };

  // Handler for dragging a recipe onto a folder
  const handleDropRecipeOnFolder = (recipeId: string, folderId: string) => {
    addRecipeToFolder(recipeId, folderId, user?.id);
    setDraggedRecipeId(null);
    setDropTargetRecipeId(null);
    setFolderDragTargetId(null);
  };

  // Animation state for deleting cards
  const [deletingRecipeId, setDeletingRecipeId] = useState<string | null>(null);
  const handleDeleteRecipe = (recipeId: string) => {
    setDeletingRecipeId(recipeId);
    setTimeout(() => {
      deleteRecipe(recipeId, user?.id);
      setFolders(getAllFolders(user?.id));
      setAllRecipes(getAllRecipes(user?.id));
      setDeletingRecipeId(null);
    }, 250); // match animation duration
  };

  // Animation state for favorite bounce
  const [bouncingHeartId, setBouncingHeartId] = useState<string | null>(null);
  const handleToggleFavorite = (recipeId: string, isFavorited: boolean) => {
    setBouncingHeartId(recipeId);
    setTimeout(() => setBouncingHeartId(null), 300);
    if (isFavorited) {
      removeRecipeFromFolder(recipeId, 'favorite', user?.id);
    } else {
      addRecipeToFolder(recipeId, 'favorite', user?.id);
    }
    setFolders(getAllFolders(user?.id));
    setAllRecipes(getAllRecipes(user?.id));
  };

  const handleIconChange = (folderId: string, newIcon: string) => {
    updateFolder(folderId, { icon: newIcon as RecipeFolder['icon'] }, user?.id);
    setFolders(getAllFolders(user?.id));
  };

  const handleDeleteFolder = (folderId: string) => {
    deleteFolder(folderId, user?.id);
    setFolders(getAllFolders(user?.id));
    setAllRecipes(getAllRecipes(user?.id));
  };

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

  if (isLoading) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Saved Recipes</h1>
        </div>
        <RecipeCardGridSkeleton count={6} />
      </main>
    );
  }

  // If a folder is selected, show only that folder's recipes
  if (selectedFolder) {
    return (
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {!isMobile && (
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            {breadcrumbs.map((crumb, idx) => (
              <span key={crumb.to} className="flex items-center gap-2">
                {idx > 0 && <span className="mx-1">&gt;</span>}
                <Link to={crumb.to} className="hover:underline text-foreground font-medium">{crumb.label}</Link>
              </span>
            ))}
          </nav>
        )}
        <div className="flex items-center gap-3 mb-8">
          {(() => {
            const Icon = getFolderIconComponent(selectedFolder.icon);
            const color = getFolderIconColor(selectedFolder.icon);
            return <Icon className={`w-7 h-7 ${color}`} />;
          })()}
          <h1 className="text-3xl font-bold">{selectedFolder.name}</h1>
        </div>
        {folderRecipes.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {folderRecipes.map(recipe => (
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
                          onClick={() => handleToggleFavorite(recipe.id, folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id))}
                          className={folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id) ? 'text-custom-red' : ''}
                        >
                          <Heart className={`w-4 h-4 ${folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id) ? 'fill-current' : ''}`} />
                        </Button>
                      </div>
                      <CardTitle className="text-base leading-tight max-h-[2.5em] overflow-hidden break-words" style={{ WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical' }}>
                        <Link to={`/recipe/${recipe.id}`}>{recipe.title}</Link>
                      </CardTitle>
                    </div>
                  ) : (
                    <div className="flex justify-between items-start gap-2">
                      <CardTitle className="text-lg overflow-hidden truncate">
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
                          onClick={() => handleToggleFavorite(recipe.id, folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id))}
                          className={folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id) ? 'text-custom-red' : ''}
                        >
                          <Heart className={`w-4 h-4 ${folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id) ? 'fill-current' : ''}`} />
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
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No recipes in this folder yet.</p>
          </div>
        )}
      </main>
    );
  }

  // Default: show all folders as cards and ungrouped recipes below
  return (
    <main className="container mx-auto px-4 py-8 max-w-6xl">
      {!isMobile && (
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
          {breadcrumbs.map((crumb, idx) => (
            <span key={crumb.to} className="flex items-center gap-2">
              {idx > 0 && <span className="mx-1">&gt;</span>}
              <Link to={crumb.to} className="hover:underline text-foreground font-medium">{crumb.label}</Link>
            </span>
          ))}
        </nav>
      )}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Saved Recipes</h1>
      </div>
      {/* Folders grid with drop support */}
      <div className="grid gap-4 sm:gap-6 md:gap-8 grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 mb-6">
        {folders
          .sort((a, b) => (a.icon === 'heart' ? -1 : 1))
          .map(folder => (
            <FolderCard
              key={folder.id}
              folder={folder}
              recipes={getRecipesInFolder(folder.id, user?.id)}
              onIconChange={handleIconChange}
              onOpenFolder={() => { window.location.search = `?folder=${folder.id}`; }}
              onDropRecipe={handleDropRecipeOnFolder}
              {...(folder.icon !== 'heart' ? { onDeleteFolder: handleDeleteFolder } : {})}
            />
          ))
        }
      </div>
      {/* Ungrouped recipes grid with drag-and-drop */}
      {ungroupedRecipes.length > 0 && (
        <div className="grid gap-4 sm:gap-6 md:gap-6 grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
          {ungroupedRecipes.map(recipe => (
            <Card
              key={recipe.id}
              className={`hover:shadow-lg transition-shadow flex flex-col
                ${isMobile ? 'p-2 min-h-[96px] h-auto' : ''}
                ${dropTargetRecipeId === recipe.id ? 'ring-2 ring-accent' : ''}
                transition-all duration-300 ease-in-out
                ${deletingRecipeId === recipe.id ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}
                ${touchDraggingRecipeId === recipe.id ? 'opacity-60 shadow-2xl' : ''}
              `}
              draggable
              onDragStart={e => {
                setDraggedRecipeId(recipe.id);
                e.dataTransfer.setData('text/plain', recipe.id);
              }}
              onDragOver={e => handleDragOver(e, recipe.id)}
              onDrop={e => handleDrop(e, recipe.id)}
              onDragEnd={() => { setDraggedRecipeId(null); setDropTargetRecipeId(null); setFolderDragTargetId(null); }}
              onTouchStart={handleRecipeTouchStart(recipe.id)}
              onTouchMove={handleRecipeTouchMove(recipe.id)}
              onTouchEnd={handleRecipeTouchEnd(recipe.id)}
            >
              <CardHeader className={`flex-shrink-0 ${isMobile ? 'p-2' : ''}`}>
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
                        onClick={() => handleToggleFavorite(recipe.id, folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id))}
                        className={(folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id) ? 'text-custom-red ' : '') + 'min-w-[44px] min-h-[44px] p-0'}
                      >
                        <Heart className={`w-4 h-4 ${folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id) ? 'fill-current' : ''} 
                          transition-transform duration-200
                          ${bouncingHeartId === recipe.id ? 'scale-125' : ''}
                        `} />
                      </Button>
                    </div>
                    <CardTitle className="text-base leading-tight max-h-[2.5em] overflow-hidden break-words" style={{ WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical' }}>
                      <Link to={`/recipe/${recipe.id}`}>{recipe.title}</Link>
                    </CardTitle>
                  </div>
                ) : (
                  <div className="flex justify-between items-start gap-2">
                    <CardTitle className="text-lg overflow-hidden truncate">
                      <Link to={`/recipe/${recipe.id}`}>{recipe.title}</Link>
                    </CardTitle>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteRecipe(recipe.id)}
                        className="text-custom-red hover:text-custom-red/80 min-w-[44px] min-h-[44px] p-0 sm:min-w-0 sm:min-h-0"
                      >
                        <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleToggleFavorite(recipe.id, folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id))}
                        className={(folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id) ? 'text-custom-red ' : '') + 'min-w-[44px] min-h-[44px] p-0 sm:min-w-0 sm:min-h-0'}
                      >
                        <Heart className={`w-4 h-4 sm:w-5 sm:h-5 ${folders.find(f => f.id === 'favorite')?.recipeIds.includes(recipe.id) ? 'fill-current' : ''} 
                          transition-transform duration-200
                          ${bouncingHeartId === recipe.id ? 'scale-125' : ''}
                        `} />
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
              <CardContent className={`flex flex-col flex-1 ${isMobile ? 'p-2' : ''}`}>
                <div className={`flex ${isMobile ? 'gap-1 pt-2' : 'gap-2 pt-4'} mt-auto`}>
                  <Link to={`/recipe/${recipe.id}`} className="flex-1">
                    <Button className={`w-full ${isMobile ? 'text-xs py-1' : ''}`} size="sm">
                      View Recipe
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      {/* Folder creation dialog */}
      <Dialog open={showFolderDialog} onOpenChange={open => {
        setShowFolderDialog(open);
        if (!open) setPendingFolderRecipeIds(null);
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Name your new folder</DialogTitle>
            <DialogDescription>Enter a name for your new folder. It will be created with the two recipes you selected.</DialogDescription>
          </DialogHeader>
          <Input
            value={newFolderName}
            onChange={e => setNewFolderName(e.target.value)}
            placeholder="Folder name"
            className="mb-4"
            autoFocus
            onKeyDown={e => {
              if (e.key === 'Enter' && newFolderName.trim()) {
                handleCreateFolder();
              }
            }}
          />
          <DialogFooter>
            <Button onClick={handleCreateFolder} disabled={!newFolderName.trim()}>Create Folder</Button>
            <Button variant="ghost" onClick={() => setShowFolderDialog(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {ungroupedRecipes.length === 0 && folders.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground mb-4">You haven't saved any recipes yet.</p>
          <Link to="/">
            <Button>Start Adding Recipes</Button>
          </Link>
        </div>
      )}
    </main>
  );
};

export default SavedRecipes; 