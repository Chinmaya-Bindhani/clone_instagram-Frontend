import { useRef, useState } from 'react';
import { uploadApi } from '@/features/post/api/uploadApi';
import type { CompleteUploadResponse } from '@/features/post/types/upload.types';
import { getApiErrorMessage } from '@/lib/apiError';

type UploadStatus = 'idle' | 'uploading' | 'completed' | 'error';

export function useMediaUpload() {
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompleteUploadResponse | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const upload = async (file: File) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('uploading');
    setProgress(0);
    setError(null);
    setResult(null);

    try {
      const { mediaId, uploadUrl } = await uploadApi.startUpload({
        content_type: file.type || 'application/octet-stream',
        size: file.size,
      });

      await uploadApi.uploadToStorage(uploadUrl, file, setProgress, controller.signal);

      const completed = await uploadApi.completeUpload(mediaId);
      setResult(completed);
      setProgress(100);
      setStatus('completed');
      return completed;
    } catch (err) {
      if (controller.signal.aborted) {
        setStatus('idle');
        setProgress(0);
        return null;
      }
      setError(getApiErrorMessage(err, 'Upload failed.'));
      setStatus('error');
      return null;
    }
  };

  const cancel = () => {
    abortRef.current?.abort();
  };

  const reset = () => {
    abortRef.current?.abort();
    setStatus('idle');
    setProgress(0);
    setError(null);
    setResult(null);
  };

  return { status, progress, error, result, upload, cancel, reset };
}
