export type ThemeMode = 'light' | 'dark' | 'system';

export interface ApiError {
  message: string;
  code?: string;
  status: number;
}
