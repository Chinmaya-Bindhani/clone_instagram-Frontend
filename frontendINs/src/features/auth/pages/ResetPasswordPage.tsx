import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Input } from '@/components';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { useResetPasswordMutation } from '@/features/auth/hooks/useAuth';
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from '@/features/auth/types/auth.types';
import { getApiErrorMessage } from '@/lib/apiError';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resetMutation = useResetPasswordMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: searchParams.get('token') ?? '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = (values: ResetPasswordInput) => {
    resetMutation.mutate(values, {
      onSuccess: () => navigate('/login', { replace: true }),
    });
  };

  return (
    <AuthLayout
      title="Reset password"
      subtitle="Choose a new password for your account."
      footer={
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Back to log in
        </Link>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Reset token"
          placeholder="Paste token from email"
          error={errors.token?.message}
          {...register('token')}
        />
        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        {resetMutation.isError ? (
          <p role="alert" className="text-sm text-danger">
            {getApiErrorMessage(resetMutation.error, 'Could not reset password.')}
          </p>
        ) : null}

        <Button type="submit" className="w-full" isLoading={resetMutation.isPending}>
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
}
