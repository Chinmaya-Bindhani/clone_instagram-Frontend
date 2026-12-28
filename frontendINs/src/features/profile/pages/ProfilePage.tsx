import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Film,
  Grid3X3,
  Layers,
  Plus,
  UserPlus,
  UserSquare2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Avatar, Button, EmptyState, Skeleton } from '@/components';
import { AuthPromptSheet } from '@/features/auth/components/AuthPromptSheet';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { usePostsQuery } from '@/features/post/hooks/usePosts';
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
  const { data: allPosts = [], isPending: postsPending } = usePostsQuery();
  const [activeTab, setActiveTab] = useState<(typeof PROFILE_TABS)[number]['id']>('posts');
  const [shareOpen, setShareOpen] = useState(false);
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
  const shareUrl = `${window.location.origin}/profile/${encodeURIComponent(displayUsername)}`;

  const userPosts = allPosts.filter((post) =>
    isOwnProfile
      ? String(post.author.id) === user.id ||
        post.author.username === user.username ||
        post.author.username === user.email
      : post.author.username === displayUsername,
  );

  const tabPosts =
    activeTab === 'posts'
      ? userPosts
      : activeTab === 'reels'
        ? userPosts.filter((post) => post.media.some((item) => item.kind === 'video'))
        : [];

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShareProfile = async () => {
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

    setShareOpen(true);
  };

  const stats = [
    { label: 'posts', value: userPosts.length },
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
            Share profile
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
          {postsPending ? (
            <div className="-mx-4 grid grid-cols-3 gap-0.5 sm:mx-0">
              <Skeleton className="aspect-square w-full rounded-none" />
              <Skeleton className="aspect-square w-full rounded-none" />
              <Skeleton className="aspect-square w-full rounded-none" />
            </div>
          ) : tabPosts.length === 0 ? (
            <EmptyState
              title={`No ${activeTab} yet`}
              description="Content will populate once posts and media are added."
            />
          ) : (
            <div className="-mx-4 grid grid-cols-3 gap-0.5 sm:mx-0">
              {tabPosts.map((post) => {
                const media = post.media[0];
                const thumbUrl = media?.urls?.thumb ?? media?.urls?.medium ?? media?.urls?.original;
                return (
                  <Link
                    key={post.id}
                    to={`/posts/${encodeURIComponent(String(post.id))}`}
                    className="relative aspect-square overflow-hidden bg-surface"
                  >
                    {thumbUrl ? (
                      media?.kind === 'video' ? (
                        <video
                          src={thumbUrl}
                          muted
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <img
                          src={thumbUrl}
                          alt={post.caption || 'Post'}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )
                    ) : (
                      <div className="flex h-full items-center justify-center p-2 text-center text-xs text-muted">
                        {post.caption}
                      </div>
                    )}
                    {post.media.length > 1 ? (
                      <Layers
                        className="absolute top-2 right-2 h-4 w-4 text-white drop-shadow"
                        aria-hidden="true"
                      />
                    ) : null}
                  </Link>
                );
              })}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {shareOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShareOpen(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-bg/60 p-4 backdrop-blur-sm sm:items-center"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Share profile"
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm space-y-4 rounded-2xl border border-border bg-surface-elevated p-5 shadow-md"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-fg">Share profile</h2>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setShareOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-fg"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-xs text-muted">{shareUrl}</span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-cta px-3 py-1.5 text-xs font-semibold text-cta-fg"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(`Check out @${displayUsername} on Lumen: ${shareUrl}`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex min-h-10 items-center justify-center rounded-xl border border-border bg-surface text-xs font-semibold text-fg hover:bg-border/30"
                >
                  WhatsApp
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(`${displayUsername} on Lumen`)}&body=${encodeURIComponent(shareUrl)}`}
                  className="flex min-h-10 items-center justify-center rounded-xl border border-border bg-surface text-xs font-semibold text-fg hover:bg-border/30"
                >
                  Email
                </a>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
