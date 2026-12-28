import { CheckCircle2, ImagePlus, UploadCloud, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input } from '@/components';
import { uploadApi } from '@/features/post/api/uploadApi';
import { useCreatePostMutation } from '@/features/post/hooks/usePosts';
import { getApiErrorMessage } from '@/lib/apiError';

type UploadStatus = 'idle' | 'uploading' | 'completed' | 'error';

export default function CreatePostPage() {
  const navigate = useNavigate();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState('');
  const [status, setStatus] = useState<UploadStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [mediaIds, setMediaIds] = useState<Array<string | number>>([]);
  const abortRef = useRef<AbortController | null>(null);
  const createPostMutation = useCreatePostMutation();

  const previews = useMemo(
    () =>
      files.map((file) => ({
        name: file.name,
        isVideo: file.type.startsWith('video/'),
        url: URL.createObjectURL(file),
      })),
    [files],
  );

  useEffect(() => {
    return () => previews.forEach((p) => URL.revokeObjectURL(p.url));
  }, [previews]);

  const resetUpload = () => {
    abortRef.current?.abort();
    setStatus('idle');
    setProgress(0);
    setError(null);
    setMediaIds([]);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    resetUpload();
    setFiles(selected);
  };

  const removeFileAt = (index: number) => {
    resetUpload();
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUploadAll = async () => {
    if (files.length === 0) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('uploading');
    setProgress(0);
    setError(null);

    const uploadedIds: Array<string | number> = [];

    try {
      for (let i = 0; i < files.length; i += 1) {
        const file = files[i]!;
        const { mediaId, uploadUrl } = await uploadApi.startUpload({
          content_type: file.type || 'application/octet-stream',
          size: file.size,
        });

        await uploadApi.uploadToStorage(
          uploadUrl,
          file,
          (filePct) => {
            setProgress(Math.round(((i + filePct / 100) / files.length) * 100));
          },
          controller.signal,
        );

        const completed = await uploadApi.completeUpload(mediaId);
        uploadedIds.push(completed.media_id ?? completed.id ?? mediaId);
      }

      setMediaIds(uploadedIds);
      setProgress(100);
      setStatus('completed');
    } catch (err) {
      if (controller.signal.aborted) {
        setStatus('idle');
        setProgress(0);
        return;
      }
      setError(getApiErrorMessage(err, 'Upload failed.'));
      setStatus('error');
    }
  };

  const handlePublish = () => {
    createPostMutation.mutate(
      {
        caption: caption.trim(),
        media_ids: mediaIds.length > 0 ? mediaIds : undefined,
      },
      {
        onSuccess: () => navigate('/', { replace: true }),
      },
    );
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold tracking-tight text-fg">Create</h1>

      <div className="space-y-4 rounded-2xl border border-border bg-surface p-5">
        {files.length === 0 ? (
          <label className="flex min-h-60 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-bg p-6 text-center transition-colors hover:bg-surface">
            <ImagePlus className="h-10 w-10 text-muted" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-fg">Select photos or videos</p>
              <p className="text-xs text-muted">Choose one or multiple files</p>
            </div>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {previews.map((item, index) => (
                <div
                  key={`${item.name}-${index}`}
                  className="relative h-56 w-48 shrink-0 overflow-hidden rounded-xl border border-border bg-bg"
                >
                  {item.isVideo ? (
                    <video src={item.url} controls className="h-full w-full object-cover" />
                  ) : (
                    <img src={item.url} alt={item.name} className="h-full w-full object-cover" />
                  )}
                  <button
                    type="button"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => removeFileAt(index)}
                    className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-bg/80 text-fg backdrop-blur-md"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            {status === 'uploading' ? (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted">
                  <span>Uploading {files.length} file(s)...</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-border">
                  <div
                    className="h-full bg-brand transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : null}

            {status === 'completed' ? (
              <p role="status" className="flex items-center gap-2 text-sm font-medium text-fg">
                <CheckCircle2 className="h-4 w-4 text-brand" aria-hidden="true" />
                <span>{mediaIds.length} file(s) uploaded and verified.</span>
              </p>
            ) : null}

            {error ? (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            ) : null}

            {status !== 'completed' ? (
              <div className="flex gap-2">
                {status === 'uploading' ? (
                  <Button
                    variant="secondary"
                    onClick={() => abortRef.current?.abort()}
                    className="flex-1 rounded-xl"
                  >
                    Cancel
                  </Button>
                ) : (
                  <Button onClick={handleUploadAll} className="flex-1 rounded-xl">
                    <UploadCloud className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {status === 'error' ? 'Retry upload' : `Upload ${files.length} file(s)`}
                    </span>
                  </Button>
                )}
              </div>
            ) : null}
          </div>
        )}

        <Input
          label="Caption"
          hideLabel
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />

        {createPostMutation.isError ? (
          <p role="alert" className="text-sm text-danger">
            {getApiErrorMessage(createPostMutation.error, 'Could not publish post.')}
          </p>
        ) : null}

        <Button
          onClick={handlePublish}
          isLoading={createPostMutation.isPending}
          disabled={!caption.trim() && status !== 'completed'}
          className="w-full rounded-xl"
        >
          Publish post
        </Button>
      </div>
    </div>
  );
}
