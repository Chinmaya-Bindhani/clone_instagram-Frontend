import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export const queryKeys = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  posts: {
    all: ['posts'] as const,
    detail: (id: string) => ['posts', id] as const,
    comments: (postId: string) => ['posts', postId, 'comments'] as const,
    replies: (commentId: string) => ['comments', commentId, 'replies'] as const,
  },
  explore: {
    all: ['explore'] as const,
    search: (q: string) => ['explore', 'search', q] as const,
  },
  reels: {
    all: ['reels'] as const,
  },
  notifications: {
    all: ['notifications'] as const,
  },
  chat: {
    threads: ['chat', 'threads'] as const,
    messages: (threadId: string) => ['chat', 'messages', threadId] as const,
  },
  profile: {
    byUsername: (username: string) => ['profile', username] as const,
  },
} as const;
