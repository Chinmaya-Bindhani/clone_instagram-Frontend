import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { postApi } from '@/features/post/api/postApi';
import type {
  CreateCommentRequest,
  CreatePostRequest,
  UpdatePostRequest,
} from '@/features/post/types/post.types';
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

export function useTogglePostLikeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => postApi.toggleLike(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(id) });
    },
  });
}

export function usePostCommentsQuery(postId: string) {
  return useQuery({
    queryKey: queryKeys.posts.comments(postId),
    queryFn: () => postApi.listComments(postId),
    enabled: Boolean(postId),
  });
}

export function useCreateCommentMutation(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateCommentRequest) => postApi.createComment(postId, payload),
    onSuccess: (_data, payload) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.comments(postId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(postId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
      if (payload.parent_id) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.posts.replies(String(payload.parent_id)),
        });
      }
    },
  });
}

export function useCommentRepliesQuery(commentId: string) {
  return useQuery({
    queryKey: queryKeys.posts.replies(commentId),
    queryFn: () => postApi.listReplies(commentId),
    enabled: Boolean(commentId),
  });
}

export function useDeleteCommentMutation(postId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) => postApi.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.comments(postId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.detail(postId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.posts.all });
    },
  });
}
