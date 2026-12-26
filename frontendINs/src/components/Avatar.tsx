import { cn } from '@/lib/utils';

type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

export interface AvatarProps {
  src?: string | null;
  alt: string;
  size?: AvatarSize;
  hasUnseenStory?: boolean;
  className?: string;
}

const sizeClasses: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

export function Avatar({
  src,
  alt,
  size = 'md',
  hasUnseenStory = false,
  className,
}: AvatarProps) {
  const initial = alt.trim().charAt(0).toUpperCase() || '?';

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center rounded-full',
        hasUnseenStory &&
          'bg-gradient-to-tr from-[var(--color-story-start)] via-[var(--color-story-mid)] to-[var(--color-story-end)] p-0.5',
        className,
      )}
    >
      <span
        className={cn(
          'inline-flex items-center justify-center overflow-hidden rounded-full bg-surface text-muted font-semibold',
          hasUnseenStory && 'ring-2 ring-bg',
          sizeClasses[size],
        )}
      >
        {src ? (
          <img src={src} alt={alt} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span aria-hidden="true">{initial}</span>
        )}
      </span>
    </span>
  );
}
