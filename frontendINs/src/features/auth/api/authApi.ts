import { apiClient } from '@/lib/apiClient';
import type {
  AuthResponse,
  AuthUser,
  ForgotPasswordInput,
  LoginInput,
  ResetPasswordInput,
  SignupInput,
  VerifyOtpInput,
} from '@/features/auth/types/auth.types';

export const authApi = {
  async getCsrf(): Promise<void> {
    await apiClient.get('/csrf/');
  },

  // TODO(BACKEND): Confirm exact login response shape.
  async login(payload: LoginInput): Promise<Partial<AuthResponse>> {
    const { data } = await apiClient.post<Partial<AuthResponse>>('/login/', payload);
    return data;
  },

  // TODO(BACKEND): Confirm exact register payload keys (e.g. fullName vs first_name) and response shape.
  async signup(payload: SignupInput): Promise<Partial<AuthResponse>> {
    const { data } = await apiClient.post<Partial<AuthResponse>>('/register/', payload);
    return data;
  },

  async getMe(): Promise<AuthUser> {
    const { data } = await apiClient.get<{
      id: number | string;
      email: string;
      username: string;
      first_name?: string;
      last_name?: string;
      avatarUrl?: string | null;
    }>('/me/');
    const fullName = [data.first_name, data.last_name].filter(Boolean).join(' ').trim();
    return {
      id: String(data.id),
      email: data.email,
      username: data.username,
      first_name: data.first_name,
      last_name: data.last_name,
      fullName: fullName || data.username,
      avatarUrl: data.avatarUrl ?? null,
    };
  },

  async logout(): Promise<void> {
    await apiClient.post('/logout/');
  },

  // TODO(BACKEND): Wire these once forgot/reset password & OTP endpoints exist.
  async verifyOtp(payload: VerifyOtpInput): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/verify-otp/', payload);
    return data;
  },

  async forgotPassword(payload: ForgotPasswordInput): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/forgot-password/', payload);
    return data;
  },

  async resetPassword(payload: ResetPasswordInput): Promise<{ message: string }> {
    const { data } = await apiClient.post<{ message: string }>('/reset-password/', {
      token: payload.token,
      password: payload.password,
    });
    return data;
  },
};
