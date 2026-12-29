import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, X } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Button, Input } from '@/components';
import { WebGLBackdrop } from '@/features/auth/components/WebGLBackdrop';
import { useLoginMutation, useSignupMutation } from '@/features/auth/hooks/useAuth';
import {
  loginSchema,
  signupSchema,
  type LoginInput,
  type SignupInput,
} from '@/features/auth/types/auth.types';
import { getApiErrorMessage } from '@/lib/apiError';

interface AuthPromptSheetProps {
  initialMode?: 'login' | 'signup';
  onClose: () => void;
}

export function AuthPromptSheet({ initialMode = 'login', onClose }: AuthPromptSheetProps) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [signupStep, setSignupStep] = useState<1 | 2>(1);
  const loginMutation = useLoginMutation();
  const signupMutation = useSignupMutation();

  const loginForm = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const signupForm = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
  });

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setSignupStep(1);
  };

  const handleLogin = (values: LoginInput) => {
    loginMutation.mutate(values, {
      onSuccess: () => navigate('/', { replace: true }),
    });
  };

  const handleNextSignupStep = async () => {
    const valid = await signupForm.trigger(['first_name', 'last_name', 'username']);
    if (valid) setSignupStep(2);
  };

  const handleSignup = (values: SignupInput) => {
    signupMutation.mutate(values, {
      onSuccess: () => navigate('/', { replace: true }),
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-bg/35 backdrop-blur-md sm:items-center sm:p-4"
    >
      <WebGLBackdrop />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'login' ? 'Sign in' : 'Create an account'}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        style={{ background: 'var(--sheet-hue-bg)' }}
        className="pb-safe relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-border px-6 pt-3 pb-7 shadow-md sm:rounded-3xl"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border" aria-hidden="true" />

        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface/80 text-muted hover:text-fg"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-7 w-7 rounded-full bg-gradient-to-tr from-[var(--color-story-start)] via-[var(--color-story-mid)] to-[var(--color-story-end)]"
          />
          <span className="text-lg font-bold tracking-tight text-fg">Lumen</span>
        </div>

        <h2 className="mt-4 text-2xl leading-tight font-bold tracking-tight text-fg">
          {mode === 'login' ? (
            <>
              Sign In Or
              <br />
              Create An Account
            </>
          ) : (
            <>
              Create Your
              <br />
              Lumen Account
            </>
          )}
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          {mode === 'signup'
            ? `Step ${signupStep} of 2 — ${signupStep === 1 ? 'Your profile details' : 'Email & password'}`
            : 'Follow creators, save posts and keep your chats.'}
        </p>

        {/* TODO(BACKEND): Connect Apple / Google OAuth endpoints when available. */}
        {mode === 'login' || signupStep === 1 ? (
          <>
            <div className="mt-5 space-y-2.5">
              <Button
                variant="primary"
                disabled
                title="OAuth endpoint pending"
                className="w-full rounded-xl bg-cta text-cta-fg disabled:opacity-85"
              >
                Continue with Apple
              </Button>
              <Button
                variant="secondary"
                disabled
                title="OAuth endpoint pending"
                className="w-full rounded-xl bg-bg shadow-sm disabled:opacity-85"
              >
                Continue with Google
              </Button>
            </div>

            <div className="my-4 flex items-center gap-3 text-xs text-muted">
              <span className="h-px flex-1 bg-border" />
              <span>or</span>
              <span className="h-px flex-1 bg-border" />
            </div>
          </>
        ) : (
          <div className="mt-5" />
        )}

        {mode === 'login' ? (
          <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-2.5" noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              error={loginForm.formState.errors.email?.message}
              {...loginForm.register('email')}
            />
            <Input
              label="Password"
              hideLabel
              type="password"
              autoComplete="current-password"
              placeholder="Your password"
              error={loginForm.formState.errors.password?.message}
              {...loginForm.register('password')}
            />

            {loginMutation.isError ? (
              <p role="alert" className="text-center text-xs text-danger">
                {getApiErrorMessage(loginMutation.error, 'Invalid credentials.')}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="secondary"
              isLoading={loginMutation.isPending}
              className="w-full rounded-xl"
            >
              Sign in with email
            </Button>
          </form>
        ) : (
          <form onSubmit={signupForm.handleSubmit(handleSignup)} noValidate>
            <AnimatePresence mode="wait">
              {signupStep === 1 ? (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-2.5"
                >
                  <div className="grid grid-cols-2 gap-2.5">
                    <Input
                      label="First name"
                      hideLabel
                      autoComplete="given-name"
                      placeholder="First name"
                      error={signupForm.formState.errors.first_name?.message}
                      {...signupForm.register('first_name')}
                    />
                    <Input
                      label="Last name"
                      hideLabel
                      autoComplete="family-name"
                      placeholder="Last name"
                      error={signupForm.formState.errors.last_name?.message}
                      {...signupForm.register('last_name')}
                    />
                  </div>
                  <Input
                    label="Username"
                    hideLabel
                    autoComplete="username"
                    placeholder="Username"
                    error={signupForm.formState.errors.username?.message}
                    {...signupForm.register('username')}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleNextSignupStep}
                    className="w-full rounded-xl"
                  >
                    Continue
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-2.5"
                >
                  <Input
                    label="Email"
                    hideLabel
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    error={signupForm.formState.errors.email?.message}
                    {...signupForm.register('email')}
                  />
                  <Input
                    label="Password"
                    hideLabel
                    type="password"
                    autoComplete="new-password"
                    placeholder="Password (min 8 chars)"
                    error={signupForm.formState.errors.password?.message}
                    {...signupForm.register('password')}
                  />
                  <Input
                    label="Confirm password"
                    hideLabel
                    type="password"
                    autoComplete="new-password"
                    placeholder="Confirm password"
                    error={signupForm.formState.errors.confirm_password?.message}
                    {...signupForm.register('confirm_password')}
                  />

                  {signupMutation.isError ? (
                    <p role="alert" className="text-center text-xs text-danger">
                      {getApiErrorMessage(signupMutation.error, 'Could not create account.')}
                    </p>
                  ) : null}

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label="Back to step 1"
                      onClick={() => setSignupStep(1)}
                      className="rounded-xl px-3"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                      type="submit"
                      variant="secondary"
                      isLoading={signupMutation.isPending}
                      className="flex-1 rounded-xl"
                    >
                      Create account
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        )}

        <p className="mt-4 text-center text-xs text-muted">
          {mode === 'login' ? (
            <>
              New here?{' '}
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className="font-semibold text-fg underline"
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already have an account?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-semibold text-fg underline"
              >
                Sign in
              </button>
            </>
          )}
          . By continuing you agree to the <span className="underline">Terms</span> and{' '}
          <span className="underline">Privacy Policy</span>.
        </p>
      </motion.div>
    </motion.div>
  );
}
