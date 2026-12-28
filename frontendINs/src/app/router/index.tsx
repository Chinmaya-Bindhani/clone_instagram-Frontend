import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '@/app/layouts/AppShell';
import {
  CreatePostPage,
  FeedPage,
  ForgotPasswordPage,
  LoginPage,
  PostDetailPage,
  ProfilePage,
  ResetPasswordPage,
  RoutePlaceholder,
  SettingsPage,
  SignupPage,
  VerifyOtpPage,
} from '@/app/router/lazyPages';
import { ErrorState } from '@/components';
import { GuestOnlyRoute, ProtectedRoute } from '@/features/auth/components/RouteGuards';

export const router = createBrowserRouter([
  {
    element: <GuestOnlyRoute />,
    errorElement: <ErrorState title="Page error" message="Unable to load this view." />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
      { path: '/verify-otp', element: <VerifyOtpPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
    ],
  },
  {
    path: '/',
    element: <AppShell />,
    errorElement: <ErrorState title="Page error" message="Unable to load this view." />,
    children: [
      {
        index: true,
        element: <FeedPage />,
      },
      {
        path: 'posts/:id',
        element: <PostDetailPage />,
      },
      {
        path: 'explore',
        element: (
          <RoutePlaceholder title="Explore" description="Explore and Search arrive in Phase 5." />
        ),
      },
      {
        path: 'reels',
        element: (
          <RoutePlaceholder title="Reels" description="Vertical Reels player arrives in Phase 6." />
        ),
      },
      {
        path: 'profile/:username',
        element: <ProfilePage />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: 'create',
            element: <CreatePostPage />,
          },
          {
            path: 'messages',
            element: (
              <RoutePlaceholder
                title="Messages"
                description="Real-time chat arrives in Phase 7."
              />
            ),
          },
          {
            path: 'notifications',
            element: (
              <RoutePlaceholder
                title="Notifications"
                description="Real-time notifications arrive in Phase 7."
              />
            ),
          },
          {
            path: 'settings',
            element: <SettingsPage />,
          },
        ],
      },
      {
        path: '*',
        element: (
          <RoutePlaceholder title="Not Found" description="The requested page does not exist." />
        ),
      },
    ],
  },
]);
