import { lazy } from 'react';

export const RoutePlaceholder = lazy(() => import('@/app/router/RoutePlaceholder'));
export const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
export const SignupPage = lazy(() => import('@/features/auth/pages/SignupPage'));
export const VerifyOtpPage = lazy(() => import('@/features/auth/pages/VerifyOtpPage'));
export const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
export const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'));
export const ProfilePage = lazy(() => import('@/features/profile/pages/ProfilePage'));
export const SettingsPage = lazy(() => import('@/features/settings/pages/SettingsPage'));
export const CreatePostPage = lazy(() => import('@/features/post/pages/CreatePostPage'));
export const FeedPage = lazy(() => import('@/features/feed/pages/FeedPage'));
export const PostDetailPage = lazy(() => import('@/features/post/pages/PostDetailPage'));
