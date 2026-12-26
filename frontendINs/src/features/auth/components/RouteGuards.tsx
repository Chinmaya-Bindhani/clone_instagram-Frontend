import { Suspense } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Skeleton } from '@/components';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';

function SessionLoadingFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-bg p-6">
      <div className="w-full max-w-sm space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  );
}

export function ProtectedRoute() {
  const location = useLocation();
  const { data: user, isPending } = useCurrentUser();

  if (isPending) {
    return <SessionLoadingFallback />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return (
    <Suspense fallback={<SessionLoadingFallback />}>
      <Outlet />
    </Suspense>
  );
}

export function GuestOnlyRoute() {
  const { data: user, isPending } = useCurrentUser();

  if (isPending) {
    return <SessionLoadingFallback />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return (
    <Suspense fallback={<SessionLoadingFallback />}>
      <Outlet />
    </Suspense>
  );
}
