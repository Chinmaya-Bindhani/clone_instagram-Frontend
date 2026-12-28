import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { postApi } from '@/features/post/api/postApi';
import type { CreatePostRequest, UpdatePostRequest } from '@/features/post/types/post.types';
import { queryKeys } from '@/lib/queryClient';

export function usePostsQuery() {
  return useQuery({
    queryKey: queryKeys.posts.all,
    queryFn: postApi.listPosts,
  });
}

export function usePostDetailQuery(id: string) {
  return useQuery({
    queryKey: queryKeys.posts.detail(id),
    queryFn: () => postApi.getPost(id),
    enabled: Boolean(id),
  });
}

export function useCreatePostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePostRequest) => postApi.createPost(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
    },
  });
}

export function useUpdatePostMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdatePostRequest) => postApi.updatePost(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(id) });
    },
  });
}

export function useDeletePostMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => postApi.deletePost(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
    },
  });
}
