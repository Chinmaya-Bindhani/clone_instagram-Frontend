import { CheckCircle2, ImagePlus, UploadCloud, X } from 'lucide-react';
import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { Button } from '@/components';
import { useMediaUpload } from '@/features/post/hooks/useMediaUpload';

export default function CreatePostPage() {
  const [file, setFile] = useState<File | null>(null);
  const { status, progress, error, upload, cancel, reset } = useMediaUpload();

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    reset();
    setFile(selected);
  };

  const handleClear = () => {
    reset();
    setFile(null);
  };

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold tracking-tight text-fg">Create</h1>

      <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
        {!file ? (
          <label className="flex min-h-60 cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-bg p-6 text-center transition-colors hover:bg-surface">
            <ImagePlus className="h-10 w-10 text-muted" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-fg">Select photo or video</p>
              <p className="text-xs text-muted">Uploads directly to storage via presigned URL</p>
            </div>
            <input
              type="file"
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="sr-only"
            />
          </label>
        ) : (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-xl border border-border bg-bg">
              {previewUrl && file.type.startsWith('video/') ? (
                <video src={previewUrl} controls className="max-h-96 w-full object-contain" />
              ) : previewUrl ? (
                <img
                  src={previewUrl}
                  alt={file.name}
                  className="max-h-96 w-full object-contain"
                />
              ) : null}
              <button
                type="button"
                aria-label="Remove selected media"
                onClick={handleClear}
                className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-bg/80 text-fg backdrop-blur-md"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {status === 'uploading' ? (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-muted">
                  <span>Uploading...</span>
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
                <span>Media uploaded and verified.</span>
              </p>
            ) : null}

            {error ? (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            ) : null}

            <div className="flex gap-2">
              {status === 'uploading' ? (
                <Button variant="secondary" onClick={cancel} className="flex-1 rounded-xl">
                  Cancel
                </Button>
              ) : (
                <Button
                  onClick={() => upload(file)}
                  disabled={status === 'completed'}
                  className="flex-1 rounded-xl"
                >
                  <UploadCloud className="h-4 w-4" aria-hidden="true" />
                  <span>{status === 'error' ? 'Retry upload' : 'Upload media'}</span>
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
