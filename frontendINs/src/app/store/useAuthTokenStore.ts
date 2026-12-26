import { create } from 'zustand';

interface AuthTokenState {
  accessToken: string | null;
  setAccessToken: (token: string | null) => void;
  clearAccessToken: () => void;
}

// Access token lives in memory only (never localStorage) to limit XSS exposure.
export const useAuthTokenStore = create<AuthTokenState>((set) => ({
  accessToken: null,
  setAccessToken: (accessToken) => set({ accessToken }),
  clearAccessToken: () => set({ accessToken: null }),
}));
