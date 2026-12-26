import { ArrowLeft, LogOut, Monitor, Moon, Sun, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components';
import { useCurrentUser, useLogoutMutation } from '@/features/auth/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import type { ThemeMode } from '@/types/common';

const THEME_OPTIONS: readonly { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: 'system', label: 'System', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

export default function SettingsPage() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { data: user } = useCurrentUser();
  const logoutMutation = useLogoutMutation();

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => navigate('/login', { replace: true }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Back"
          onClick={() => navigate(-1)}
          className="md:hidden"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Button>
        <h1 className="text-xl font-bold tracking-tight text-fg">Settings and activity</h1>
      </div>

      <section className="space-y-2">
        <h2 className="px-1 text-xs font-semibold tracking-wider text-muted uppercase">
          Your account
        </h2>
        <div className="rounded-2xl border border-border bg-surface p-2">
          <Link
            to="/profile/me"
            className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 hover:bg-bg"
          >
            <User className="h-5 w-5 text-muted" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-fg">Accounts Center</p>
              <p className="truncate text-xs text-muted">
                {user ? `${user.fullName} (@${user.username})` : 'Manage your profile'}
              </p>
            </div>
          </Link>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="px-1 text-xs font-semibold tracking-wider text-muted uppercase">
          Appearance
        </h2>
        <div className="grid grid-cols-3 gap-2 rounded-2xl border border-border bg-surface p-2">
          {THEME_OPTIONS.map(({ value, label, icon: Icon }) => {
            const active = theme === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                className={cn(
                  'flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors',
                  active ? 'bg-cta text-cta-fg' : 'text-muted hover:bg-bg hover:text-fg',
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="pt-2">
        <Button
          variant="secondary"
          isLoading={logoutMutation.isPending}
          onClick={handleLogout}
          className="w-full justify-start gap-2.5 rounded-2xl text-danger"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          <span>Log out</span>
        </Button>
      </section>
    </div>
  );
}
