import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/components/ThemeProvider';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Layout from '@/components/Layout';
import Index from '@/pages/Index';
import SavedRecipes from '@/pages/SavedRecipes';
import FavoritedRecipes from '@/pages/FavoritedRecipes';
import RecipeDetail from '@/pages/RecipeDetail';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import Profile from '@/pages/Profile';

const queryClient = new QueryClient();

// Error boundary for individual components
class ComponentErrorBoundary extends React.Component<
  { children: React.ReactNode; componentName: string },
  { hasError: boolean; error?: Error }
> {
  constructor(props: { children: React.ReactNode; componentName: string }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(`Error in ${this.props.componentName}:`, error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 text-center">
          <h3 className="text-lg font-semibold text-custom-red mb-2">
            Error in {this.props.componentName}
          </h3>
          <p className="text-gray-600 mb-4">
            {this.state.error?.message || 'An error occurred'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  console.log('App component rendering...');
  
  try {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            <TooltipProvider>
              <Router>
              <Routes>
                {/* Public routes */}
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                
                {/* Protected routes */}
                <Route path="/" element={
                  <ProtectedRoute>
                    <Layout>
                      <ComponentErrorBoundary componentName="Index">
                        <Index />
                      </ComponentErrorBoundary>
                    </Layout>
                  </ProtectedRoute>
                } />
                <Route path="/saved" element={
                  <ProtectedRoute>
                    <Layout>
                      <ComponentErrorBoundary componentName="SavedRecipes">
                        <SavedRecipes />
                      </ComponentErrorBoundary>
                    </Layout>
                  </ProtectedRoute>
                } />
                <Route path="/favorited" element={
                  <ProtectedRoute>
                    <Layout>
                      <ComponentErrorBoundary componentName="FavoritedRecipes">
                        <FavoritedRecipes />
                      </ComponentErrorBoundary>
                    </Layout>
                  </ProtectedRoute>
                } />
                <Route path="/recipe/:id" element={
                  <ProtectedRoute>
                    <Layout>
                      <ComponentErrorBoundary componentName="RecipeDetail">
                        <RecipeDetail />
                      </ComponentErrorBoundary>
                    </Layout>
                  </ProtectedRoute>
                } />
                <Route path="/profile" element={
                  <ProtectedRoute>
                    <Layout>
                      <ComponentErrorBoundary componentName="Profile">
                        <Profile />
                      </ComponentErrorBoundary>
                    </Layout>
                  </ProtectedRoute>
                } />
              </Routes>
              <Toaster />
              <Sonner />
            </Router>
          </TooltipProvider>
        </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    );
  } catch (error) {
    console.error('Error in App component:', error);
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8">
          <h1 className="text-2xl font-bold text-custom-red mb-4">App Error</h1>
          <p className="text-gray-600 mb-4">
            There was an error loading the app: {error.message}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }
}

export default App;
