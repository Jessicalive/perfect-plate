import { Card } from '@/components/ui/card';
import { Heart, Folder, Utensils, Cookie, BookOpen, Pizza, MoreVertical, Trash2, Beef, Bookmark, Carrot, ChefHat, Coffee, Croissant, Drumstick, Fish, Leaf, Wheat, Wine } from 'lucide-react';
import { RecipeFolder, SavedRecipe } from '@/types/recipe';
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useIsMobile } from '@/hooks/use-mobile';

interface FolderCardProps {
  folder: RecipeFolder;
  recipes: SavedRecipe[];
  onIconChange?: (folderId: string, newIcon: string) => void;
  onOpenFolder?: (folderId: string) => void;
  onDeleteFolder?: (folderId: string) => void;
  onDropRecipe?: (recipeId: string, folderId: string) => void;
}

const AVAILABLE_ICONS = [
  { id: 'heart', icon: Heart, label: 'Heart' },
  { id: 'utensils', icon: Utensils, label: 'Utensils' },
  { id: 'cookie', icon: Cookie, label: 'Cookie' },
  { id: 'book-open', icon: BookOpen, label: 'Book' },
  { id: 'pizza', icon: Pizza, label: 'Pizza' },
  { id: 'folder', icon: Folder, label: 'Folder' },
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

const FolderCard = ({ folder, recipes, onIconChange, onOpenFolder, onDeleteFolder, onDropRecipe }: FolderCardProps) => {
  const [showIconDialog, setShowIconDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [currentIcon, setCurrentIcon] = useState<RecipeFolder['icon']>(folder.icon);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const isMobile = useIsMobile();

  // Touch drag state
  const [touchDragging, setTouchDragging] = useState(false);
  const [touchDragOver, setTouchDragOver] = useState(false);
  let touchTimeout: number | undefined;

  useEffect(() => {
    if (folder.name.toLowerCase().includes('favorit') && currentIcon !== 'heart') {
      setCurrentIcon('heart');
      onIconChange?.(folder.id, 'heart');
    }
  }, [folder.name, folder.id, currentIcon, onIconChange]);

  const handleIconChange = (newIcon: string) => {
    setCurrentIcon(newIcon as RecipeFolder['icon']);
    onIconChange?.(folder.id, newIcon);
    setShowIconDialog(false);
  };

  const getIconComponent = (iconId: string) => {
    const iconData = AVAILABLE_ICONS.find(icon => icon.id === iconId);
    return iconData ? iconData.icon : Folder;
  };

  const IconComponent = getIconComponent(currentIcon);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const recipeId = e.dataTransfer.getData('text/plain');
    if (recipeId && onDropRecipe) {
      onDropRecipe(recipeId, folder.id);
    }
  };

  // Touch event handlers for mobile drag-and-drop
  const handleTouchStart = (e: React.TouchEvent) => {
    if (!isMobile) return;
    setTouchDragging(true);
    // Optionally, set a timeout to distinguish tap vs drag
    touchTimeout = window.setTimeout(() => {
      setTouchDragging(true);
    }, 100);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isMobile || !touchDragging) return;
    // Get touch position
    const touch = e.touches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    // If the target is this folder card, set drag over
    if (target && (target as HTMLElement).closest(`[data-folder-id='${folder.id}']`)) {
      setTouchDragOver(true);
    } else {
      setTouchDragOver(false);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isMobile) return;
    setTouchDragging(false);
    setTouchDragOver(false);
    // Get touch position
    const touch = e.changedTouches[0];
    const target = document.elementFromPoint(touch.clientX, touch.clientY);
    if (target && (target as HTMLElement).closest(`[data-folder-id='${folder.id}']`)) {
      // Simulate drop (you may need to get the dragged recipe id from context or prop)
      // Example: onDropRecipe(draggedRecipeId, folder.id);
    }
    if (touchTimeout) {
      clearTimeout(touchTimeout);
    }
  };

  return (
    <>
      <Card
        data-folder-id={folder.id}
        className={`relative cursor-pointer transition-shadow hover:shadow-lg
          ${isDragOver || touchDragOver ? 'ring-2 ring-accent' : ''}
          p-2 md:p-4 min-h-[96px] md:min-h-[120px] flex flex-col`
        }
        onClick={() => onOpenFolder?.(folder.id)}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="flex items-center gap-3 md:gap-4 p-2 md:p-4 flex-1">
          <IconComponent className="w-6 h-6 sm:w-8 sm:h-8" />
          <span
            className="font-semibold text-base sm:text-lg flex-1 break-words sm:whitespace-normal sm:overflow-hidden sm:max-h-[4.5em] sm:[display:-webkit-box] sm:[-webkit-line-clamp:3] sm:[-webkit-box-orient:vertical]"
          >
            {folder.name}
          </span>
          {folder.icon !== 'heart' && (
            <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="ml-1 sm:ml-2 mt-[-0.5rem] text-muted-foreground hover:text-foreground min-w-[44px] min-h-[44px] p-0 sm:min-w-0 sm:min-h-0"
                  tabIndex={0}
                  aria-label="Folder actions"
                  onClick={e => e.stopPropagation()}
                >
                  <MoreVertical className="w-4 h-4 sm:w-5 sm:h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={e => {
                  e.stopPropagation();
                  setDropdownOpen(false);
                  setTimeout(() => setShowIconDialog(true), 0);
                }}>
                  Change Icon
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive" onClick={e => { e.stopPropagation(); setShowDeleteDialog(true); setDropdownOpen(false); }}>
                  <Trash2 className="w-4 h-4 mr-2" /> Delete Folder
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
        {/* Recipe count bottom, left-aligned */}
        <div className={`w-full flex justify-start items-end ${isMobile ? 'pb-2 pl-2' : 'pb-4 pl-4'} mt-auto`}>
          <span className={isMobile ? 'text-xs text-muted-foreground' : 'text-base text-muted-foreground'}>
            {recipes.length} recipe{recipes.length === 1 ? '' : 's'}
          </span>
        </div>
      </Card>
      {/* Icon Selection Dialog */}
      <Dialog open={showIconDialog} onOpenChange={setShowIconDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg font-semibold">Choose Folder Icon</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-4 py-4">
            {AVAILABLE_ICONS.filter(i => i.id !== 'heart').map((iconData) => {
              const Icon = iconData.icon;
              const isSelected = currentIcon === iconData.id;
              return (
                <button
                  key={iconData.id}
                  onClick={() => handleIconChange(iconData.id)}
                  className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200 hover:scale-105 ${
                    isSelected 
                      ? 'border-accent bg-accent/10' 
                      : 'border-border hover:border-accent/50 hover:bg-accent/5'
                  }`}
                >
                  <Icon className={`w-8 h-8 mb-2 ${
                    isSelected ? 'text-accent' : 'text-muted-foreground'
                  }`} />
                  <span className={`text-sm font-medium ${
                    isSelected ? 'text-accent' : 'text-muted-foreground'
                  }`}>
                    {iconData.label}
                  </span>
                </button>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
      {/* Delete confirmation dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this folder?</DialogTitle>
          </DialogHeader>
          <p>All recipes in this folder will be moved back to ungrouped. This action cannot be undone.</p>
          <DialogFooter>
            <Button variant="destructive" onClick={() => { setShowDeleteDialog(false); onDeleteFolder?.(folder.id); }}>Delete</Button>
            <Button variant="ghost" onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default FolderCard; 