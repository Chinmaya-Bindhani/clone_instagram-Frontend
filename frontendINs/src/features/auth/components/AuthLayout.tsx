import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components';

interface AuthLayoutProps {
  title: string;
  subtitle?: ReactNode;
  showSocial?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}

function BrandMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 32 32"
      className="mx-auto h-9 w-9 text-fg"
      fill="currentColor"
    >
      {Array.from({ length: 12 }).map((_, index) => (
        <rect
          key={index}
          x="14.75"
          y="2"
          width="2.5"
          height="8"
          rx="1.25"
          transform={`rotate(${index * 30} 16 16)`}
        />
      ))}
    </svg>
  );
}

export function AuthLayout({
  title,
  subtitle,
  showSocial = false,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-auth-backdrop px-4 py-8 text-fg">
      <div className="w-full max-w-sm">
        <div className="rounded-3xl border border-border bg-surface px-7 py-9 shadow-md">
          <div className="mb-7 text-center">
            <Link to="/" aria-label="Lumen home" className="inline-block">
              <BrandMark />
            </Link>
            <h1 className="mt-5 text-2xl font-bold tracking-tight text-fg">{title}</h1>
            {subtitle ? <div className="mt-1.5 text-sm text-muted">{subtitle}</div> : null}
          </div>

          {children}

          {showSocial ? (
            <>
              <div className="my-4 flex items-center gap-3 text-xs text-muted">
                <span className="h-px flex-1 bg-border" />
                <span>OR</span>
                <span className="h-px flex-1 bg-border" />
              </div>

              {/* TODO(BACKEND): Connect social OAuth endpoints when available. */}
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  variant="secondary"
                  size="md"
                  disabled
                  title="OAuth endpoint pending"
                  className="rounded-xl bg-surface-elevated"
                >
                  Google
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  disabled
                  title="OAuth endpoint pending"
                  className="rounded-xl bg-surface-elevated"
                >
                  Apple
                </Button>
              </div>
            </>
          ) : null}

          {footer ? <div className="mt-6 text-center text-xs text-muted">{footer}</div> : null}

          <p className="mt-6 text-center text-xs leading-relaxed text-muted">
            You acknowledge that you read, and agree, to our{' '}
            <span className="underline">Terms of Service</span> and our{' '}
            <span className="underline">Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
