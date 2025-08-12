import { useState, useEffect } from 'react';
import { Sidebar, SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "./ui/sidebar";
import { Plus, BookOpen, Heart, LogOut, Settings, User as UserIcon, ChevronDown, Folder, Utensils, Cookie, Pizza } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { SavedRecipe, RecipeFolder } from '@/types/recipe';
import { getAllFolders, getRecipesInFolder, getAllRecipes } from '@/utils/recipeUtils';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { ThemeToggle } from '@/components/ThemeToggle';
import type { User } from '@supabase/supabase-js';
import { useSidebar } from './ui/sidebar';

export function AppSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();
  const { toast } = useToast();
  const [folders, setFolders] = useState<RecipeFolder[]>([]);
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);
  const { isMobile, setOpenMobile } = useSidebar();

  // Same icon mapping as FolderCard
  const AVAILABLE_ICONS = [
    { id: 'heart', icon: Heart, label: 'Heart' },
    { id: 'utensils', icon: Utensils, label: 'Utensils' },
    { id: 'cookie', icon: Cookie, label: 'Cookie' },
    { id: 'book-open', icon: BookOpen, label: 'Book' },
    { id: 'pizza', icon: Pizza, label: 'Pizza' },
    { id: 'folder', icon: Folder, label: 'Folder' },
  ];

  const getIconComponent = (iconId: string) => {
    const iconData = AVAILABLE_ICONS.find(icon => icon.id === iconId);
    return iconData ? iconData.icon : Folder;
  };

  const refreshRecipes = () => {
    setFolders(getAllFolders(user?.id));
    setSavedRecipes(getAllRecipes(user?.id));
  };

  useEffect(() => {
    refreshRecipes();
  }, [location, user?.id]);

  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key && e.key.startsWith('savedRecipesData_')) {
        refreshRecipes();
      }
    };
    window.addEventListener('storage', handleStorageChange);
    const handleCustomStorageChange = (event: CustomEvent) => {
      // Only refresh if the event is for the current user or no user is specified
      if (!event.detail?.userId || event.detail.userId === user?.id) {
        refreshRecipes();
      }
    };
    window.addEventListener('savedRecipesChanged', handleCustomStorageChange as EventListener);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('savedRecipesChanged', handleCustomStorageChange as EventListener);
    };
  }, [user?.id]);

  const handleSavedRecipesClick = () => {
    navigate('/saved');
  };

  const handleFolderClick = (folderId: string) => {
    navigate(`/saved?folder=${folderId}`);
  };

  const handleRecipeClick = (recipeId: string) => {
    navigate(`/recipe/${recipeId}`);
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out successfully",
        description: "You have been signed out of your account.",
      });
      navigate('/login');
    } catch (error) {
      toast({
        title: "Error signing out",
        description: "There was an error signing out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleNavigate = (to: string) => {
    navigate(to);
    if (isMobile) setOpenMobile(false);
  };

  const getUserInitials = (user: User) => {
    if (user.user_metadata?.full_name) {
      const names = user.user_metadata.full_name.split(' ');
      return names.map((name: string) => name[0]).join('').toUpperCase().substring(0, 2);
    }
    if (user.email) {
      return user.email.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  const getUserDisplayName = (user: User) => {
    if (user.user_metadata?.full_name) {
      return user.user_metadata.full_name;
    }
    if (user.email) {
      return user.email.split('@')[0];
    }
    return 'User';
  };

  const getUserEmail = (user: User) => {
    return user.email || 'No email';
  };

  const getUserAvatar = (user: User) => {
    return user.user_metadata?.avatar_url || null;
  };

  return (
    <Sidebar>
      <div className="flex flex-col h-full">
        <SidebarHeader>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-sidebar-accent transition-colors">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={user ? getUserAvatar(user) : undefined} width={40} height={40} loading="lazy" sizes="(max-width: 640px) 32px, 40px" />
                  <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                    {user ? getUserInitials(user) : 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 text-left">
                  <p className="font-medium text-sidebar-foreground">
                    {user ? getUserDisplayName(user) : 'User'}
                  </p>
                  <p className="text-xs text-sidebar-muted-foreground">
                    {user ? getUserEmail(user) : 'Not signed in'}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-sidebar-foreground/50" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              <DropdownMenuItem onClick={() => handleNavigate('/profile')}>
                <UserIcon className="mr-2 h-4 w-4" />
                <span>Profile</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={() => { handleNavigate('/'); window.location.href = "/"; }}
                className={location.pathname === '/' ? 'bg-sidebar-accent text-sidebar-accent-foreground' : ''}
              > 
                <Plus className="w-5 h-5 mr-2" /> Search Recipe
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton 
                onClick={() => handleNavigate('/saved')}
                className={location.pathname === '/saved' || location.search.includes('folder=') ? 'bg-sidebar-accent text-sidebar-accent-foreground' : ''}
              > 
                <BookOpen className="w-5 h-5 mr-2" /> Saved Recipes
                {savedRecipes.length > 0 && (
                  <span className="ml-auto text-xs bg-black text-white px-2 py-1 rounded-full">
                    {savedRecipes.length}
                  </span>
                )}
              </SidebarMenuButton>
              {/* Folders as subcategories */}
              <ul className="ml-4 mt-2 space-y-1">
                {folders
                  .sort((a, b) => (a.icon === 'heart' ? -1 : 1))
                  .map((folder) => {
                    const IconComponent = getIconComponent(folder.icon);
                    return (
                      <SidebarMenuItem key={folder.id}>
                        <SidebarMenuButton
                          onClick={() => { handleNavigate(`/saved?folder=${folder.id}`); }}
                          className={`text-sm py-2 px-3 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground ${location.search.includes(folder.id) ? 'bg-sidebar-accent text-sidebar-accent-foreground' : ''}`}
                        >
                          <IconComponent 
                            className={`w-4 h-4 mr-2 ${folder.icon === 'heart' ? 'text-custom-red' : 'text-foreground'}`}
                          />
                          <span className="truncate">{folder.name}</span>
                          {getRecipesInFolder(folder.id).length > 0 && (
                            <span className="ml-auto text-xs bg-muted text-foreground px-2 py-1 rounded-full">
                              {getRecipesInFolder(folder.id).length}
                            </span>
                          )}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
              </ul>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        {/* Theme Toggle at bottom */}
        <div className="mt-auto p-4">
          <div className="flex items-center justify-center">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </Sidebar>
  );
}

export default AppSidebar;