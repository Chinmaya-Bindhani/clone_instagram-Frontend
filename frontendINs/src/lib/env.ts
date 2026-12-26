export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  wsUrl: import.meta.env.VITE_WS_URL || 'ws://127.0.0.1:8000',
} as const;
