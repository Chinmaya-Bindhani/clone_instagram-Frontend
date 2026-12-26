import axios from 'axios';
import { useAuthTokenStore } from '@/app/store/useAuthTokenStore';
import { env } from '@/lib/env';

const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true,
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
  headers: {
    'Content-Type': 'application/json',
  },
});

let csrfReady = false;
let csrfPromise: Promise<void> | null = null;

function getCookie(name: string): string | null {
  const match = document.cookie
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

apiClient.interceptors.request.use(async (config) => {
  const token = useAuthTokenStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const method = config.method?.toLowerCase() ?? 'get';
  if (MUTATING_METHODS.has(method) && !config.url?.includes('/csrf/')) {
    if (!csrfReady) {
      if (!csrfPromise) {
        csrfPromise = axios
          .get(`${env.apiBaseUrl}/csrf/`, { withCredentials: true })
          .then(() => {
            csrfReady = true;
          })
          .finally(() => {
            csrfPromise = null;
          });
      }
      await csrfPromise;
    }

    const csrfToken = getCookie('csrftoken');
    if (csrfToken) {
      config.headers['X-CSRFToken'] = csrfToken;
    }
  }

  return config;
});
