import { apiClient } from '@/lib/apiClient';
import type { CreatePostRequest, Post, UpdatePostRequest } from '@/features/post/types/post.types';

type PaginatedPosts = {
  results?: Post[];
};

export const postApi = {
  // TODO(BACKEND): Confirm whether GET /upload/posts/ returns an array or DRF { results } pagination.
  async listPosts(): Promise<Post[]> {
    const { data } = await apiClient.get<Post[] | PaginatedPosts>('/upload/posts/', {
      baseURL: '',
    });
    return Array.isArray(data) ? data : (data.results ?? []);
  },

  async createPost(payload: CreatePostRequest): Promise<Post> {
    const { data } = await apiClient.post<Post>('/upload/posts/', payload, {
      baseURL: '',
    });
    return data;
  },

  async getPost(id: string): Promise<Post> {
    const { data } = await apiClient.get<Post>(`/upload/posts/${encodeURIComponent(id)}/`, {
      baseURL: '',
    });
    return data;
  },

  async updatePost(id: string, payload: UpdatePostRequest): Promise<Post> {
    const { data } = await apiClient.patch<Post>(
      `/upload/posts/${encodeURIComponent(id)}/`,
      payload,
      { baseURL: '' },
    );
    return data;
  },

  async deletePost(id: string): Promise<void> {
    await apiClient.delete(`/upload/posts/${encodeURIComponent(id)}/`, {
      baseURL: '',
    });
  },
};
