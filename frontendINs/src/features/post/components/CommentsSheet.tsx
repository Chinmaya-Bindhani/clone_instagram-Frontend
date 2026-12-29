import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CommentsPanel } from '@/features/post/components/CommentsPanel';

interface CommentsSheetProps {
  open: boolean;
  postId: string;
  onClose: () => void;
}

export function CommentsSheet({ open, postId, onClose }: CommentsSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-bg/50 backdrop-blur-md sm:items-center sm:p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Comments"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            style={{ background: 'var(--sheet-hue-bg)' }}
            className="pb-safe flex h-[72dvh] w-full max-w-md flex-col rounded-t-3xl border border-border px-5 pt-3 pb-5 shadow-md sm:h-[600px] sm:rounded-3xl"
          >
            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-border" aria-hidden="true" />

            <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
              <h2 className="text-base font-bold text-fg">Comments</h2>
              <button
                type="button"
                aria-label="Close comments"
                onClick={onClose}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface/80 text-muted hover:text-fg"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <CommentsPanel postId={postId} />
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
