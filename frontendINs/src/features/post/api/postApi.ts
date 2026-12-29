import { apiClient } from '@/lib/apiClient';
import type {
  CreateCommentRequest,
  CreatePostRequest,
  Post,
  PostComment,
  PostLikeResponse,
  UpdatePostRequest,
} from '@/features/post/types/post.types';

type Paginated<T> = {
  results?: T[];
};

const ROOT = { baseURL: '' } as const;

function unwrapList<T>(data: T[] | Paginated<T>): T[] {
  return Array.isArray(data) ? data : (data.results ?? []);
}

export const postApi = {
  async listPosts(): Promise<Post[]> {
    const { data } = await apiClient.get<Post[] | Paginated<Post>>('/upload/posts/', ROOT);
    return [...unwrapList(data)].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  },

  async createPost(payload: CreatePostRequest): Promise<Post> {
    const { data } = await apiClient.post<Post>('/upload/posts/', payload, ROOT);
    return data;
  },

  async getPost(id: string): Promise<Post> {
    const { data } = await apiClient.get<Post>(`/upload/posts/${encodeURIComponent(id)}/`, ROOT);
    return data;
  },

  async updatePost(id: string, payload: UpdatePostRequest): Promise<Post> {
    const { data } = await apiClient.patch<Post>(
      `/upload/posts/${encodeURIComponent(id)}/`,
      payload,
      ROOT,
    );
    return data;
  },

  async deletePost(id: string): Promise<void> {
    await apiClient.delete(`/upload/posts/${encodeURIComponent(id)}/`, ROOT);
  },

  // TODO(BACKEND): Confirm whether like endpoint toggles on POST or uses POST/DELETE.
  async toggleLike(id: string): Promise<PostLikeResponse> {
    const { data } = await apiClient.post<PostLikeResponse>(
      `/upload/posts/${encodeURIComponent(id)}/like/`,
      undefined,
      ROOT,
    );
    return data;
  },

  async listComments(postId: string): Promise<PostComment[]> {
    const { data } = await apiClient.get<PostComment[] | Paginated<PostComment>>(
      `/upload/posts/${encodeURIComponent(postId)}/comments/`,
      ROOT,
    );
    return unwrapList(data);
  },

  async createComment(postId: string, payload: CreateCommentRequest): Promise<PostComment> {
    const { data } = await apiClient.post<PostComment>(
      `/upload/posts/${encodeURIComponent(postId)}/comments/`,
      payload,
      ROOT,
    );
    return data;
  },

  async listReplies(commentId: string): Promise<PostComment[]> {
    const { data } = await apiClient.get<PostComment[] | Paginated<PostComment>>(
      `/upload/comments/${encodeURIComponent(commentId)}/replies/`,
      ROOT,
    );
    return unwrapList(data);
  },

  async deleteComment(commentId: string): Promise<void> {
    await apiClient.delete(`/upload/comments/${encodeURIComponent(commentId)}/`, ROOT);
  },
};
