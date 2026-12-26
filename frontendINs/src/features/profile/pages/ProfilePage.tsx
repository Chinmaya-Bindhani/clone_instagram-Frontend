import { AnimatePresence, motion } from 'framer-motion';
import { Film, Grid3X3, Plus, UserPlus, UserSquare2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Avatar, Button, EmptyState, Skeleton } from '@/components';
import { AuthPromptSheet } from '@/features/auth/components/AuthPromptSheet';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { cn } from '@/lib/utils';

const PROFILE_TABS = [
  { id: 'posts', label: 'Posts', icon: Grid3X3 },
  { id: 'reels', label: 'Reels', icon: Film },
  { id: 'tagged', label: 'Tagged', icon: UserSquare2 },
] as const;

export default function ProfilePage() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { data: user, isPending } = useCurrentUser();
  const [activeTab, setActiveTab] = useState<(typeof PROFILE_TABS)[number]['id']>('posts');
  const [copied, setCopied] = useState(false);
  const [authDismissed, setAuthDismissed] = useState(false);

  if (isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-44 w-full rounded-2xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <EmptyState
          title="Sign in to view your profile"
          description="Follow creators, save posts and keep your chats."
          action={
            <Button onClick={() => setAuthDismissed(false)} className="rounded-xl">
              Sign in or create account
            </Button>
          }
        />
        <AnimatePresence>
          {!authDismissed ? <AuthPromptSheet onClose={() => setAuthDismissed(true)} /> : null}
        </AnimatePresence>
      </>
    );
  }

  const isOwnProfile = !username || username === 'me' || username === user.username;
  const displayUsername = isOwnProfile ? user.username : username;

  const handleShareProfile = async () => {
    const shareUrl = `${window.location.origin}/profile/${encodeURIComponent(displayUsername)}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${displayUsername} on Lumen`,
          text: `Check out @${displayUsername} on Lumen`,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }

    await navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const stats = [
    { label: 'posts', value: 0 },
    { label: 'followers', value: 0 },
    { label: 'following', value: 0 },
  ];

  return (
    <div className="space-y-4">
      <section className="space-y-3.5 px-1">
        <div className="flex items-center gap-6">
          <div className="relative shrink-0">
            <Avatar src={user.avatarUrl} alt={displayUsername} size="xl" hasUnseenStory />
            {isOwnProfile ? (
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                aria-label="Add to story"
                onClick={() => navigate('/create')}
                className="absolute right-0 bottom-0 flex h-6 w-6 items-center justify-center rounded-full border-2 border-bg bg-fg text-bg"
              >
                <Plus className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              </motion.button>
            ) : null}
          </div>

          <div className="min-w-0 flex-1 space-y-2.5">
            <p className="truncate text-sm font-semibold text-fg">
              {isOwnProfile ? user.fullName : displayUsername}
            </p>

            <div className="grid grid-cols-3 gap-2">
              {stats.map((stat) => (
                <div key={stat.label} className="leading-tight">
                  <p className="text-base font-bold text-fg">{stat.value}</p>
                  <p className="text-xs text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {isOwnProfile ? <p className="text-sm text-fg">{user.email}</p> : null}

        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/settings')}
            className="min-h-9 flex-1 rounded-lg bg-surface px-3 text-sm font-semibold text-fg transition-colors hover:bg-border/40"
          >
            Edit profile
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={handleShareProfile}
            className="min-h-9 flex-1 rounded-lg bg-surface px-3 text-sm font-semibold text-fg transition-colors hover:bg-border/40"
          >
            {copied ? 'Link copied' : 'Share profile'}
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            aria-label="Discover people"
            onClick={() => navigate('/explore')}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface text-fg transition-colors hover:bg-border/40"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" />
          </motion.button>
        </div>
      </section>

      <div role="tablist" aria-label="Profile sections" className="flex border-b border-border">
        {PROFILE_TABS.map(({ id, label, icon: Icon }) => {
          const isSelected = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-label={label}
              aria-selected={isSelected}
              onClick={() => setActiveTab(id)}
              className={cn(
                'relative flex min-h-11 flex-1 items-center justify-center transition-colors',
                isSelected ? 'text-fg' : 'text-muted hover:text-fg',
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {isSelected ? (
                <motion.span
                  layoutId="profile-tab-underline"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-x-4 bottom-0 h-0.5 rounded-full bg-fg"
                />
              ) : null}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.15 }}
        >
          <EmptyState
            title={`No ${activeTab} yet`}
            description="Content will populate once posts and media are added."
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
