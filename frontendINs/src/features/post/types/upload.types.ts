export interface StartUploadRequest {
  content_type: string;
  size: number;
}

// TODO(BACKEND): Confirm exact response field names from POST /api/uploads/.
export interface StartUploadResponse {
  id?: string | number;
  media_id?: string | number;
  upload_url?: string;
  url?: string;
}

// TODO(BACKEND): Confirm exact response field names from POST /api/uploads/<media_id>/complete/.
export interface CompleteUploadResponse {
  id?: string | number;
  media_id?: string | number;
  status?: string;
  file_url?: string;
  url?: string;
}
