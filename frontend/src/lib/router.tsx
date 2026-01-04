import { createRootRoute, createRoute, createRouter, useNavigate, Outlet } from '@tanstack/react-router';
import React from 'react';
import { HomePage } from '@pages/HomePage';
import { BrowsePage } from '@pages/BrowsePage';
import { BookDetailsPage } from '@pages/BookDetailsPage';
import { LoginPage } from '@pages/LoginPage';
import { RegisterPage } from '@pages/RegisterPage';
import { RecommendationsPage } from '@pages/RecommendationsPage';
import { AdminPage } from '@pages/AdminPage';
import { AdminUsersPage } from '@pages/AdminUsersPage';
import { ProfilePage } from '@pages/ProfilePage';
import { Header } from '@components/Header';
import { ErrorBoundary } from '@components/Error';
import { useAuth } from '@context/AuthContext';
import '../index.css';

// Root layout
const RootLayout: React.FC = () => {
  return (
    <ErrorBoundary >
       <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
        <Header />

        <main className="flex-1 w-full">
          
            <Outlet />
          
        </main>
      </div>
    </ErrorBoundary>
  );
};
// Protected route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  
  React.useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate({ to: '/login' });
    }
  }, [isAuthenticated, loading, navigate]);

  if (loading || !isAuthenticated) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return <>{children}</>;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (!loading && user?.role !== 'ADMIN') {
      navigate({ to: '/' });
    }
  }, [user, loading, navigate]);
  
  if (loading || user?.role !== 'ADMIN') {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  return <>{children}</>;
};

// Routes
const rootRoute = createRootRoute({
  component: RootLayout,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
});

const browseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/browse',
  component: BrowsePage,
});

const bookDetailsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/books/$id',
  component: BookDetailsPage,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: RegisterPage,
});

const recommendationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/recommendations',
  component: () => (
    <ProtectedRoute>
      <RecommendationsPage />
    </ProtectedRoute>
  ),
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin',
  component: () => (
    <AdminRoute>
      <AdminPage />
    </AdminRoute>
  ),
});

const adminUsersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/users',
  component: () => (
    <AdminRoute>
      <AdminUsersPage />
    </AdminRoute>
  ),
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profile',
  component: () => (
    <ProtectedRoute>
      <ProfilePage />
    </ProtectedRoute>
  ),
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  browseRoute,
  bookDetailsRoute,
  loginRoute,
  registerRoute,
  recommendationsRoute,
  adminRoute,
  adminUsersRoute,
  profileRoute,
]);

export const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
