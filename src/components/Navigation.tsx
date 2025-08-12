
import { useState } from 'react';
import { Camera, User, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

const Navigation = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="bg-background shadow-sm border-b">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Camera className="w-8 h-8 text-green-600" />
            <span className="font-bold text-xl text-gray-800">RecipeAI</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-4">
            <Button variant="ghost">Home</Button>
            <Button variant="ghost">My Recipes</Button>
            <Button variant="ghost">Settings</Button>
            <Button variant="outline" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Sign In
            </Button>
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden">
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <div className="flex flex-col gap-4 mt-8">
                  <Button variant="ghost" className="justify-start">Home</Button>
                  <Button variant="ghost" className="justify-start">My Recipes</Button>
                  <Button variant="ghost" className="justify-start">Settings</Button>
                  <Button variant="outline" className="justify-start flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Sign In
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
