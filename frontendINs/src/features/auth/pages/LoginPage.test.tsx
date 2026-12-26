import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { useAuthTokenStore } from '@/app/store/useAuthTokenStore';
import { authApi } from '@/features/auth/api/authApi';
import LoginPage from '@/features/auth/pages/LoginPage';

function renderLogin() {
  const testQueryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={testQueryClient}>
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('LoginPage', () => {
  it('shows validation errors on empty submit', async () => {
    renderLogin();

    fireEvent.click(screen.getByRole('button', { name: 'Sign in with email' }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(await screen.findByText('Password must be at least 6 characters')).toBeInTheDocument();
  });

  it('stores access token in memory on successful login', async () => {
    const loginSpy = vi.spyOn(authApi, 'login').mockResolvedValueOnce({
      accessToken: 'jwt-test-token',
      user: {
        id: 'u1',
        username: 'alex',
        fullName: 'Alex Rivera',
        email: 'alex@example.com',
      },
    });

    renderLogin();

    fireEvent.input(screen.getByLabelText('Email'), {
      target: { value: 'alex@example.com' },
    });
    fireEvent.input(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign in with email' }));

    await waitFor(() => {
      expect(loginSpy).toHaveBeenCalledWith(
        { email: 'alex@example.com', password: 'password123' },
        expect.anything(),
      );
      expect(useAuthTokenStore.getState().accessToken).toBe('jwt-test-token');
    });

    loginSpy.mockRestore();
  });
});
