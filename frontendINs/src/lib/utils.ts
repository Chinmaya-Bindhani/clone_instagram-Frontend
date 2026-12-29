import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatHandle(
  value: string,
  currentUser?: { id: string; username: string; email?: string } | null,
  authorId?: string | number,
): string {
  if (
    currentUser &&
    ((authorId !== undefined && String(authorId) === currentUser.id) ||
      value === currentUser.email)
  ) {
    return currentUser.username;
  }
  return value.includes('@') ? (value.split('@')[0] ?? value) : value;
}
