export interface PostAuthor {
  id: string | number;
  username: string;
  avatar_url?: string | null;
}

export interface PostMediaUrls {
  thumb?: string;
  medium?: string;
  original?: string;
}

export interface PostMedia {
  id: string;
  kind: 'image' | 'video' | string;
  width?: number | null;
  height?: number | null;
  duration_sec?: number | null;
  urls?: PostMediaUrls;
}

export interface Post {
  id: number | string;
  author: PostAuthor;
  caption: string;
  status?: string;
  media: PostMedia[];
  like_count: number;
  comment_count: number;
  is_liked: boolean;
  created_at: string;
}

// TODO(BACKEND): Confirm exact payload keys expected by POST /upload/posts/.
export interface CreatePostRequest {
  caption: string;
  media_ids?: Array<string | number>;
}

export interface UpdatePostRequest {
  caption?: string;
}
