import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Input } from '@/components';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { useVerifyOtpMutation } from '@/features/auth/hooks/useAuth';
import { verifyOtpSchema, type VerifyOtpInput } from '@/features/auth/types/auth.types';
import { getApiErrorMessage } from '@/lib/apiError';

export default function VerifyOtpPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const verifyMutation = useVerifyOtpMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyOtpInput>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      email: searchParams.get('email') ?? '',
      code: '',
    },
  });

  const onSubmit = (values: VerifyOtpInput) => {
    verifyMutation.mutate(values, {
      onSuccess: () => navigate('/', { replace: true }),
    });
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the 6-digit code sent to your inbox."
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
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Verification code"
          inputMode="numeric"
          maxLength={6}
          placeholder="123456"
          error={errors.code?.message}
          {...register('code')}
        />

        {verifyMutation.isError ? (
          <p role="alert" className="text-sm text-danger">
            {getApiErrorMessage(verifyMutation.error, 'Invalid or expired code.')}
          </p>
        ) : null}

        <Button type="submit" className="w-full" isLoading={verifyMutation.isPending}>
          Verify account
        </Button>
      </form>
    </AuthLayout>
  );
}
