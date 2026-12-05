import type { ReactNode } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { GeminiKeyGateGlobal } from '@/components/geminiKeyGateGlobal';
import { useAuth } from '@/hooks/useAuth';
import { HomeScreen } from '@/view/homeScreen';
import { LoginScreen } from '@/view/loginScreen';
import { NotFoundScreen } from '@/view/notFoundScreen';
import { PlayScreen } from '@/view/playScreen';
import { ProfileScreen } from '@/view/profileScreen';
import { StoryBuilderScreen } from '@/view/storyBuilderScreen';
import { ROUTES } from './types';

function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to={ROUTES.login} replace />;
  if (user.hasGeminiApiKey === false) {
    return <GeminiKeyGateGlobal />;
  }
  return <>{children}</>;
}

function PublicOnly({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to={ROUTES.home} replace />;
  return <>{children}</>;
}

const router = createBrowserRouter([
  {
    path: ROUTES.login,
    element: (
      <PublicOnly>
        <LoginScreen />
      </PublicOnly>
    ),
  },
  {
    path: ROUTES.home,
    element: (
      <RequireAuth>
        <HomeScreen />
      </RequireAuth>
    ),
  },
  {
    path: ROUTES.studio,
    element: (
      <RequireAuth>
        <StoryBuilderScreen />
      </RequireAuth>
    ),
  },
  {
    path: ROUTES.studioEdit,
    element: (
      <RequireAuth>
        <StoryBuilderScreen />
      </RequireAuth>
    ),
  },
  {
    path: ROUTES.play,
    element: (
      <RequireAuth>
        <PlayScreen />
      </RequireAuth>
    ),
  },
  {
    path: ROUTES.profile,
    element: (
      <RequireAuth>
        <ProfileScreen />
      </RequireAuth>
    ),
  },
  { path: '*', element: <NotFoundScreen /> },
]);

export function AppRoutes() {
  return <RouterProvider router={router} />;
}
