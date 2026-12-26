import axios from 'axios';
import { apiClient } from '@/lib/apiClient';
import type {
  CompleteUploadResponse,
  StartUploadRequest,
  StartUploadResponse,
} from '@/features/post/types/upload.types';

export const uploadApi = {
  // TODO(BACKEND): Confirm exact prefix (/upload/uploads/ vs /api/uploads/) and payload keys.
  async startUpload(payload: StartUploadRequest): Promise<{ mediaId: string; uploadUrl: string }> {
    const { data } = await apiClient.post<StartUploadResponse>('/upload/uploads/', payload, {
      baseURL: '',
    });
    const mediaId = data.media_id ?? data.id;
    const uploadUrl = data.upload_url ?? data.url;
    if (!mediaId || !uploadUrl) {
      throw new Error('Upload initialization response is missing media_id or upload_url.');
    }
    return { mediaId: String(mediaId), uploadUrl };
  },

  async uploadToStorage(
    uploadUrl: string,
    file: File,
    onProgress?: (percent: number) => void,
    signal?: AbortSignal,
  ): Promise<void> {
    await axios.put(uploadUrl, file, {
      signal,
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
      },
      onUploadProgress: (event) => {
        if (!onProgress || !event.total) return;
        onProgress(Math.round((event.loaded * 100) / event.total));
      },
    });
  },

  async completeUpload(mediaId: string): Promise<CompleteUploadResponse> {
    const { data } = await apiClient.post<CompleteUploadResponse>(
      `/upload/uploads/${encodeURIComponent(mediaId)}/complete/`,
      undefined,
      { baseURL: '' },
    );
    return data;
  },
};
