import { motion, useScroll, useSpring } from 'framer-motion';
import { ChevronDown, Heart, LogOut, Menu, Monitor, Moon, Plus, Search, Sun } from 'lucide-react';
import { Suspense, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { NAV_ITEMS } from '@/app/layouts/navItems';
import { Avatar, Button, Skeleton } from '@/components';
import { useCurrentUser, useLogoutMutation } from '@/features/auth/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import type { ThemeMode } from '@/types/common';

const THEME_CYCLE: Record<ThemeMode, ThemeMode> = {
  system: 'light',
  light: 'dark',
  dark: 'system',
};

const THEME_ICON = {
  light: Sun,
  dark: Moon,
  system: Monitor,
} as const;

function getRouteOrder(pathname: string): number {
  if (pathname.startsWith('/profile')) {
    return NAV_ITEMS.findIndex((item) => item.to.startsWith('/profile'));
  }
  const idx = NAV_ITEMS.findIndex((item) =>
    item.to === '/' ? pathname === '/' : pathname.startsWith(item.to),
  );
  return idx === -1 ? NAV_ITEMS.length : idx;
}

export function AppShell() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { theme, setTheme } = useTheme();
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogoutMutation();

  const ThemeIcon = THEME_ICON[theme];
  const mobileBottomItems = NAV_ITEMS.filter((item) => item.showOnMobileBottom);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 300, damping: 32, restDelta: 0.001 });
  const [navHidden, setNavHidden] = useState(false);
  const lastScrollY = useRef(0);
  const [routeDir, setRouteDir] = useState(() => ({
    path: pathname,
    order: getRouteOrder(pathname),
    dir: 1,
  }));

  if (pathname !== routeDir.path) {
    const nextOrder = getRouteOrder(pathname);
    setRouteDir({
      path: pathname,
      order: nextOrder,
      dir: nextOrder >= routeDir.order ? 1 : -1,
    });
  }

  useEffect(() => {
    lastScrollY.current = window.scrollY || document.documentElement.scrollTop;
    const onScroll = () => {
      const currentY = window.scrollY || document.documentElement.scrollTop;
      const delta = currentY - lastScrollY.current;
      if (currentY < 24) {
        setNavHidden(false);
      } else if (delta > 6) {
        setNavHidden(true);
      } else if (delta < -6) {
        setNavHidden(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => navigate('/login', { replace: true }),
    });
  };

  return (
    <div className="min-h-dvh overflow-x-clip bg-bg text-fg">
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed top-0 right-0 left-0 z-50 h-0.5 origin-left bg-brand"
      />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-brand focus:px-3 focus:py-2 focus:text-sm focus:text-brand-fg"
      >
        Skip to content
      </a>

      {/* Desktop / Tablet Left Sidebar */}
      <aside
        aria-label="Primary navigation"
        className="fixed inset-y-0 left-0 z-30 hidden w-20 flex-col justify-between border-r border-border bg-bg px-3 py-6 md:flex xl:w-60 xl:px-4"
      >
        <div className="space-y-6">
          <NavLink
            to="/"
            className="flex min-h-11 items-center justify-center rounded-lg px-2 text-xl font-bold tracking-tight xl:justify-start"
          >
            <span className="xl:hidden">L</span>
            <span className="hidden xl:inline">Lumen</span>
          </NavLink>

          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-11 items-center justify-center gap-3 rounded-lg px-3 text-sm transition-colors xl:justify-start',
                    isActive
                      ? 'bg-surface font-semibold text-fg'
                      : 'text-muted hover:bg-surface hover:text-fg',
                  )
                }
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="hidden xl:inline">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="space-y-1">
          <Button
            variant="ghost"
            size="md"
            aria-label={`Theme: ${theme}. Click to switch.`}
            onClick={() => setTheme(THEME_CYCLE[theme])}
            className="w-full justify-center xl:justify-start"
          >
            <ThemeIcon className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="hidden capitalize xl:inline">Theme: {theme}</span>
          </Button>
          <Button
            variant="ghost"
            size="md"
            aria-label="Log out"
            isLoading={logoutMutation.isPending}
            onClick={handleLogout}
            className="w-full justify-center xl:justify-start"
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">Log out</span>
          </Button>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <motion.header
        animate={{ y: navHidden ? -64 : 0, opacity: navHidden ? 0 : 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        className="pt-safe sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border/60 bg-bg/75 px-4 backdrop-blur-xl backdrop-saturate-150 md:hidden"
      >
        <NavLink
          to="/create"
          aria-label="Create"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-fg transition-transform active:scale-90 hover:bg-surface"
        >
          <Plus className="h-5 w-5" aria-hidden="true" />
        </NavLink>

        {pathname.startsWith('/profile') && user ? (
          <div className="flex items-center gap-1 text-base font-bold tracking-tight text-fg">
            <span className="max-w-44 truncate">{user.username}</span>
            <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
          </div>
        ) : (
          <NavLink
            to="/"
            style={{ fontFamily: 'var(--font-brand)' }}
            className="absolute left-1/2 -translate-x-1/2 text-[28px] leading-none tracking-wide text-fg"
          >
            Lumen
          </NavLink>
        )}

        <div className="flex items-center gap-1.5">
          {!pathname.startsWith('/profile') ? (
            <>
              <NavLink
                to="/explore"
                aria-label="Search"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-fg transition-transform active:scale-90 hover:bg-surface"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
              </NavLink>
              <NavLink
                to="/notifications"
                aria-label="Notifications"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-fg transition-transform active:scale-90 hover:bg-border/30"
              >
                <Heart className="h-4 w-4" aria-hidden="true" />
              </NavLink>
            </>
          ) : (
            <NavLink
              to="/settings"
              aria-label="Settings and activity"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-fg transition-transform active:scale-90 hover:bg-surface"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </NavLink>
          )}
        </div>
      </motion.header>

      {/* Main Content + Desktop Suggestions Rail */}
      <div className="pb-24 md:pl-20 md:pb-0 xl:pl-60">
        <div className="mx-auto flex max-w-5xl justify-center gap-8 px-4 py-6">
          <main id="main-content" className="w-full max-w-xl min-w-0">
            <Suspense
              fallback={
                <div className="space-y-4">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-64 w-full" />
                </div>
              }
            >
              <div
                key={`${pathname}-${routeDir.dir}`}
                className={routeDir.dir > 0 ? 'page-slide-next' : 'page-slide-prev'}
              >
                <Outlet />
              </div>
            </Suspense>
          </main>

          <aside aria-label="Suggestions" className="hidden w-72 shrink-0 space-y-4 lg:block">
            <div className="flex items-center justify-between rounded-xl border border-border bg-surface p-4">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar src={user?.avatarUrl} alt={user?.username ?? 'User'} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{user?.username ?? 'Account'}</p>
                  <p className="truncate text-xs text-muted">{user?.fullName ?? ''}</p>
                </div>
              </div>
              <NavLink to="/settings" className="text-xs font-semibold text-brand hover:underline">
                Settings
              </NavLink>
            </div>

            <div className="rounded-xl border border-border bg-surface p-4">
              <p className="text-xs font-semibold text-muted">Suggested for you</p>
              <p className="mt-2 text-xs text-muted">
                Suggestions will populate after Follow API integration.
              </p>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Liquid-Glass Floating Pill Dock */}
      <div className="pb-safe pointer-events-none fixed inset-x-4 bottom-3 z-30 md:hidden">
        <nav
          aria-label="Mobile navigation"
          style={{
            background: 'var(--glass-bg)',
            borderColor: 'var(--glass-border)',
            boxShadow: 'var(--glass-shadow)',
          }}
          className="pointer-events-auto mx-auto flex max-w-md items-center justify-between rounded-full border p-1.5 backdrop-blur-2xl backdrop-saturate-150"
        >
          {mobileBottomItems.map(({ to, label, icon: Icon }) => {
            const isActive = to === '/' ? pathname === '/' : pathname.startsWith(to);

            return (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                aria-label={label}
                className="relative flex-1"
              >
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  className={cn(
                    'relative z-10 flex min-h-12 items-center justify-center rounded-full p-2 transition-colors',
                    isActive ? 'text-fg' : 'text-muted hover:text-fg',
                  )}
                >
                  {isActive ? (
                    <motion.span
                      layoutId="mobile-nav-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      style={{
                        background: 'var(--glass-pill)',
                        boxShadow: 'var(--shadow-sm)',
                      }}
                      className="absolute inset-0 -z-10 rounded-full"
                    />
                  ) : null}
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </motion.div>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
