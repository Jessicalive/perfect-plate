import { SidebarProvider, SidebarInset, useSidebar } from '@/components/ui/sidebar';
import AppSidebar from '@/components/AppSidebar';
import { Menu, Home, BookOpen, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate, useLocation } from 'react-router-dom';

function MobileMenuButton() {
  const { toggleSidebar, isMobile } = useSidebar();
  if (!isMobile) return null;
  return (
    <div className="md:hidden p-2">
      <Button variant="ghost" size="icon" onClick={toggleSidebar} aria-label="Open menu">
        <Menu className="w-6 h-6" />
      </Button>
    </div>
  );
}

function BottomNavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  // Only show on mobile
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-background border-t flex md:hidden justify-around items-center h-14 shadow-lg">
      <button
        className={`flex flex-col items-center flex-1 py-2 ${location.pathname === '/' ? 'text-primary' : 'text-muted-foreground'}`}
        onClick={() => navigate('/')}
        aria-label="Home"
      >
        <Home className="w-6 h-6 mb-1" />
        <span className="text-xs">Home</span>
      </button>
      <button
        className={`flex flex-col items-center flex-1 py-2 ${location.pathname.startsWith('/saved') ? 'text-primary' : 'text-muted-foreground'}`}
        onClick={() => navigate('/saved')}
        aria-label="Saved"
      >
        <BookOpen className="w-6 h-6 mb-1" />
        <span className="text-xs">Saved</span>
      </button>
      <button
        className={`flex flex-col items-center flex-1 py-2 ${location.pathname === '/profile' ? 'text-primary' : 'text-muted-foreground'}`}
        onClick={() => navigate('/profile')}
        aria-label="Profile"
      >
        <User className="w-6 h-6 mb-1" />
        <span className="text-xs">Profile</span>
      </button>
    </nav>
  );
}

interface LayoutProps {
  children: React.ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <SidebarProvider>
      {/* Only show sidebar and menu button on desktop */}
      <div className="hidden md:block">
        <AppSidebar />
      </div>
      <SidebarInset>
        <div className="min-h-screen bg-background pb-14 md:pb-0">
          {children}
        </div>
        {/* Bottom nav bar for mobile */}
        <BottomNavBar />
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Layout; 