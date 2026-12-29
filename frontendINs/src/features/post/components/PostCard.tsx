import { motion } from 'framer-motion';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Repeat2,
  Send,
  Trash2,
} from 'lucide-react';
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Avatar } from '@/components';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { CommentsSheet } from '@/features/post/components/CommentsSheet';
import { FeedVideo } from '@/features/post/components/FeedVideo';
import { useDeletePostMutation, useTogglePostLikeMutation } from '@/features/post/hooks/usePosts';
import type { Post } from '@/features/post/types/post.types';
import { cn, formatHandle } from '@/lib/utils';

interface PostCardProps {
  post: Post;
  isDetail?: boolean;
}

function formatRelativeTime(iso?: string): string {
  if (!iso) return 'Just now';
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function PostCard({ post, isDetail = false }: PostCardProps) {
  const { data: currentUser } = useCurrentUser();
  const deleteMutation = useDeletePostMutation();
  const likeMutation = useTogglePostLikeMutation();
  const [expanded, setExpanded] = useState(false);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);

  const authorName = formatHandle(post.author.username, currentUser, post.author.id);
  const avatarUrl = post.author.avatar_url ?? null;
  const mediaItems = post.media ?? [];
  const isOwner = Boolean(currentUser && String(post.author.id) === currentUser.id);

  const caption = post.caption ?? '';
  const isLongCaption = caption.length > 90 && !expanded && !isDetail;

  const scrollToSlide = (index: number) => {
    const container = carouselRef.current;
    if (!container) return;
    const clamped = Math.max(0, Math.min(index, mediaItems.length - 1));
    container.scrollTo({ left: clamped * container.clientWidth, behavior: 'smooth' });
    setActiveIndex(clamped);
  };

  const handleScroll = () => {
    const container = carouselRef.current;
    if (!container || container.clientWidth === 0) return;
    setActiveIndex(Math.round(container.scrollLeft / container.clientWidth));
  };

  return (
    <article className="-mx-4 bg-bg pb-4 sm:mx-0 sm:rounded-2xl sm:border sm:border-border">
      {/* Header */}
      <header className="flex items-center justify-between px-3.5 py-2.5">
        <Link
          to={`/profile/${encodeURIComponent(authorName)}`}
          className="flex min-w-0 items-center gap-2.5"
        >
          <Avatar src={avatarUrl} alt={authorName} size="sm" hasUnseenStory />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold text-fg">{authorName}</p>
            <p className="text-[11px] text-muted">{formatRelativeTime(post.created_at)}</p>
          </div>
        </Link>

        <div className="flex items-center gap-1.5">
          {!isOwner ? (
            <span className="rounded-lg bg-surface px-3 py-1.5 text-xs font-semibold text-fg">
              Follow
            </span>
          ) : null}

          {isOwner ? (
            <button
              type="button"
              aria-label="Delete post"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(String(post.id))}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted transition-colors hover:bg-danger/10 hover:text-danger disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <Link
              to={`/posts/${encodeURIComponent(String(post.id))}`}
              aria-label="Post options"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted hover:text-fg"
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </header>

      {/* Edge-to-edge Multi-Media Carousel */}
      {mediaItems.length > 0 ? (
        <div className="relative bg-surface">
          <div
            ref={carouselRef}
            onScroll={handleScroll}
            className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {mediaItems.map((item) => {
              const isVideoItem = item.kind === 'video';
              const url = isVideoItem
                ? (item.urls?.mp4_720 ?? item.urls?.original)
                : (item.urls?.medium ?? item.urls?.original ?? item.urls?.thumb);
              if (!url) return null;
              return (
                <div
                  key={item.id}
                  className="flex w-full shrink-0 snap-center items-center justify-center"
                >
                  {isVideoItem ? (
                    <FeedVideo src={url} poster={item.urls?.thumb} />
                  ) : (
                    <img
                      src={url}
                      alt={caption || `Post by ${authorName}`}
                      loading={isDetail ? 'eager' : 'lazy'}
                      className="max-h-[34rem] w-full object-cover"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {mediaItems.length > 1 ? (
            <>
              <span className="absolute top-3 right-3 rounded-full bg-bg/75 px-2.5 py-0.5 text-xs font-medium text-fg backdrop-blur-md">
                {activeIndex + 1}/{mediaItems.length}
              </span>

              {activeIndex > 0 ? (
                <button
                  type="button"
                  aria-label="Previous slide"
                  onClick={() => scrollToSlide(activeIndex - 1)}
                  className="absolute top-1/2 left-2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-bg/75 text-fg backdrop-blur-md sm:inline-flex"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}

              {activeIndex < mediaItems.length - 1 ? (
                <button
                  type="button"
                  aria-label="Next slide"
                  onClick={() => scrollToSlide(activeIndex + 1)}
                  className="absolute top-1/2 right-2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-bg/75 text-fg backdrop-blur-md sm:inline-flex"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : null}
            </>
          ) : null}
        </div>
      ) : null}

      {/* Carousel Dots */}
      {mediaItems.length > 1 ? (
        <div className="flex justify-center gap-1.5 pt-2.5">
          {mediaItems.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => scrollToSlide(idx)}
              className={cn(
                'h-1.5 rounded-full transition-all',
                idx === activeIndex ? 'w-3 bg-brand' : 'w-1.5 bg-border',
              )}
            />
          ))}
        </div>
      ) : null}

      {/* Action Bar */}
      <div className="flex items-center justify-between px-3.5 pt-2.5 text-fg">
        <div className="flex items-center gap-4">
          <motion.button
            type="button"
            whileTap={{ scale: 0.82 }}
            aria-label={post.is_liked ? 'Unlike' : 'Like'}
            disabled={likeMutation.isPending}
            onClick={() => likeMutation.mutate(String(post.id))}
            className="inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <motion.span
              key={String(post.is_liked)}
              initial={{ scale: 0.75 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            >
              <Heart
                className={cn('h-6 w-6', post.is_liked && 'fill-danger text-danger')}
                aria-hidden="true"
              />
            </motion.span>
            {post.like_count > 0 ? (
              <span className="text-xs font-semibold">{post.like_count}</span>
            ) : null}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.85 }}
            aria-label="Comments"
            onClick={() => setCommentsOpen(true)}
            className="inline-flex items-center gap-1.5"
          >
            <MessageCircle className="h-6 w-6" aria-hidden="true" />
            {post.comment_count > 0 ? (
              <span className="text-xs font-semibold">{post.comment_count}</span>
            ) : null}
          </motion.button>

          <Repeat2 className="h-6 w-6" aria-hidden="true" />
          <Send className="h-5 w-5" aria-hidden="true" />
        </div>

        <Bookmark className="h-6 w-6" aria-hidden="true" />
      </div>

      {/* Caption & Timestamp */}
      <div className="space-y-1 px-3.5 pt-2">
        {post.like_count > 0 ? (
          <p className="text-xs font-semibold text-fg">
            {post.like_count} {post.like_count === 1 ? 'like' : 'likes'}
          </p>
        ) : null}

        {caption ? (
          <p className="text-sm leading-snug text-fg">
            <Link
              to={`/profile/${encodeURIComponent(authorName)}`}
              className="mr-1.5 font-semibold hover:underline"
            >
              {authorName}
            </Link>
            {isLongCaption ? `${caption.slice(0, 90)}... ` : caption}
            {isLongCaption ? (
              <button
                type="button"
                onClick={() => setExpanded(true)}
                className="text-xs text-muted hover:text-fg"
              >
                more
              </button>
            ) : null}
          </p>
        ) : null}

        <p className="text-[11px] text-muted">{formatRelativeTime(post.created_at)}</p>
      </div>

      <CommentsSheet
        open={commentsOpen}
        postId={String(post.id)}
        onClose={() => setCommentsOpen(false)}
      />
    </article>
  );
}
