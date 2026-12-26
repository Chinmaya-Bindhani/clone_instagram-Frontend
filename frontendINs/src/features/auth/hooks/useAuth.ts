import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthTokenStore } from '@/app/store/useAuthTokenStore';
import { authApi } from '@/features/auth/api/authApi';
import type { AuthResponse } from '@/features/auth/types/auth.types';
import { queryKeys } from '@/lib/queryClient';

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: authApi.getMe,
    retry: false,
    staleTime: 1000 * 60 * 5,
  });
}

function useApplyAuthSession() {
  const queryClient = useQueryClient();
  const setAccessToken = useAuthTokenStore((s) => s.setAccessToken);

  return async (data: Partial<AuthResponse>) => {
    if (data.accessToken) {
      setAccessToken(data.accessToken);
    }
    if (data.user) {
      queryClient.setQueryData(queryKeys.auth.me, data.user);
    } else {
      await queryClient.invalidateQueries({ queryKey: queryKeys.auth.me });
    }
  };
}

export function useLoginMutation() {
  const applySession = useApplyAuthSession();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: applySession,
  });
}

export function useSignupMutation() {
  const applySession = useApplyAuthSession();
  return useMutation({
    mutationFn: authApi.signup,
    onSuccess: applySession,
  });
}

export function useVerifyOtpMutation() {
  const applySession = useApplyAuthSession();
  return useMutation({
    mutationFn: authApi.verifyOtp,
    onSuccess: applySession,
  });
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: authApi.forgotPassword,
  });
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: authApi.resetPassword,
  });
}

export function useLogoutMutation() {
  const queryClient = useQueryClient();
  const clearAccessToken = useAuthTokenStore((s) => s.clearAccessToken);

  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      clearAccessToken();
      queryClient.setQueryData(queryKeys.auth.me, null);
      queryClient.removeQueries({ queryKey: queryKeys.auth.me });
    },
  });
}
