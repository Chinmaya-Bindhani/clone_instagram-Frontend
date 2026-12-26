import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Button, Input } from '@/components';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { useForgotPasswordMutation } from '@/features/auth/hooks/useAuth';
import {
  forgotPasswordSchema,
  type ForgotPasswordInput,
} from '@/features/auth/types/auth.types';
import { getApiErrorMessage } from '@/lib/apiError';

export default function ForgotPasswordPage() {
  const forgotMutation = useForgotPasswordMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = (values: ForgotPasswordInput) => {
    forgotMutation.mutate(values);
  };

  return (
    <AuthLayout
      title="Forgot password"
      subtitle="Enter your email and we will send a reset link."
      footer={
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Back to log in
        </Link>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        {forgotMutation.isError ? (
          <p role="alert" className="text-sm text-danger">
            {getApiErrorMessage(forgotMutation.error, 'Could not send reset link.')}
          </p>
        ) : null}

        {forgotMutation.isSuccess ? (
          <p role="status" className="text-sm text-fg">
            {forgotMutation.data.message || 'Check your email for password reset instructions.'}
          </p>
        ) : null}

        <Button type="submit" className="w-full" isLoading={forgotMutation.isPending}>
          Send reset link
        </Button>
      </form>
    </AuthLayout>
  );
}
