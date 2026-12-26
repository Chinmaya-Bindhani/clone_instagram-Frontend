import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/Button';
import { cn } from '@/lib/utils';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Something went wrong',
  message = 'Please try again in a moment.',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface p-8 text-center',
        className,
      )}
    >
      <AlertCircle className="h-8 w-8 text-danger" aria-hidden="true" />
      <div className="space-y-1">
        <h2 className="text-base font-semibold text-fg">{title}</h2>
        <p className="max-w-sm text-sm text-muted">{message}</p>
      </div>
      {onRetry ? (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
