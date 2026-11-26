import { createBrowserRouter, type RouteObject } from 'react-router';
import { LandingPage } from '../features/landing/LandingPage';
import { AppShell } from './AppShell';
import { NotFound } from './NotFound';
import { RequireProfile } from './RequireProfile';

const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      {
        path: '/tasarim',
        lazy: async () => ({ Component: (await import('../features/styleguide/StyleGuidePage')).StyleGuidePage }),
      },
    ]
  : [];

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  {
    path: '/baslangic',
    lazy: async () => ({ Component: (await import('../features/onboarding/OnboardingPage')).OnboardingPage }),
  },
  {
    element: <RequireProfile />,
    children: [
      {
        element: <AppShell />,
        children: [
          { path: '/ogren', lazy: async () => ({ Component: (await import('../features/learn/LearnPage')).LearnPage }) },
          { path: '/bruno', lazy: async () => ({ Component: (await import('../features/bruno-chat/BrunoHub')).BrunoHub }) },
          {
            path: '/bruno/sohbet',
            lazy: async () => ({ Component: (await import('../features/bruno-chat/FreeChatPage')).FreeChatPage }),
          },
          {
            path: '/bruno/eposta',
            lazy: async () => ({ Component: (await import('../features/bruno-chat/EmailWorkshopPage')).EmailWorkshopPage }),
          },
          { path: '/lig', lazy: async () => ({ Component: (await import('../features/league/LeaguePage')).LeaguePage }) },
          { path: '/profil', lazy: async () => ({ Component: (await import('../features/profile/ProfilePage')).ProfilePage }) },
        ],
      },
      {
        path: '/ders/:lessonId',
        lazy: async () => ({ Component: (await import('../features/lesson/LessonPage')).LessonPage }),
      },
      {
        path: '/bruno/senaryo/:scenarioId',
        lazy: async () => ({ Component: (await import('../features/bruno-chat/ScenarioPage')).ScenarioPage }),
      },
    ],
  },
  ...devRoutes,
  { path: '*', element: <NotFound /> },
]);
