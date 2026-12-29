import { X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Avatar, Button, EmptyState, Input, Skeleton } from '@/components';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import {
  useCommentRepliesQuery,
  useCreateCommentMutation,
  usePostCommentsQuery,
} from '@/features/post/hooks/usePosts';
import type { PostComment } from '@/features/post/types/post.types';
import { getApiErrorMessage } from '@/lib/apiError';
import { formatHandle } from '@/lib/utils';

function formatShortTime(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

function CommentReplies({
  commentId,
  currentUser,
  onReply,
}: {
  commentId: string;
  currentUser?: { id: string; username: string; email?: string } | null;
  onReply: (comment: PostComment) => void;
}) {
  const { data: replies = [], isPending } = useCommentRepliesQuery(commentId);

  if (isPending) {
    return <Skeleton className="ml-10 h-8 w-48" />;
  }

  return (
    <div className="ml-10 space-y-3 border-l border-border/60 pl-3">
      {replies.map((reply) => {
        const username = formatHandle(reply.user.username, currentUser, reply.user.id);
        const replyToName = reply.reply_to ? formatHandle(reply.reply_to, currentUser) : null;
        return (
          <div key={reply.id} className="flex items-start gap-2.5 text-sm">
            <Avatar src={reply.user.avatar_url} alt={username} size="sm" />
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-fg">{username}</span>
                <span className="text-xs text-muted">{formatShortTime(reply.created_at)}</span>
              </div>
              <p className="leading-snug text-fg">
                {replyToName ? <span className="mr-1.5 text-brand">@{replyToName}</span> : null}
                <span>{reply.text}</span>
              </p>
              <button
                type="button"
                onClick={() => onReply(reply)}
                className="pt-0.5 text-xs font-medium text-muted hover:text-fg"
              >
                Reply
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function CommentItem({
  comment,
  currentUser,
  onReply,
}: {
  comment: PostComment;
  currentUser?: { id: string; username: string; email?: string } | null;
  onReply: (comment: PostComment) => void;
}) {
  const [showReplies, setShowReplies] = useState(false);
  const username = formatHandle(comment.user.username, currentUser, comment.user.id);

  return (
    <div className="space-y-3">
      <div className="flex items-start gap-3 text-sm">
        <Avatar src={comment.user.avatar_url} alt={username} size="sm" />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-fg">{username}</span>
            <span className="text-xs text-muted">{formatShortTime(comment.created_at)}</span>
          </div>
          <p className="leading-snug text-fg">{comment.text}</p>
          <div className="flex items-center gap-4 pt-0.5 text-xs text-muted">
            <button
              type="button"
              onClick={() => onReply(comment)}
              className="font-medium hover:text-fg"
            >
              Reply
            </button>
            {comment.reply_count > 0 ? (
              <button
                type="button"
                onClick={() => setShowReplies((prev) => !prev)}
                className="font-medium hover:text-fg"
              >
                {showReplies ? 'Hide replies' : `View replies (${comment.reply_count})`}
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {showReplies ? (
        <CommentReplies
          commentId={String(comment.id)}
          currentUser={currentUser}
          onReply={onReply}
        />
      ) : null}
    </div>
  );
}

export function CommentsPanel({ postId }: { postId: string }) {
  const { data: currentUser } = useCurrentUser();
  const { data: comments = [], isPending: commentsPending } = usePostCommentsQuery(postId);
  const createComment = useCreateCommentMutation(postId);

  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState<PostComment | null>(null);

  const topLevelComments = comments.filter((c) => !c.parent_id);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    createComment.mutate(
      {
        text: trimmed,
        parent_id: replyTo ? Number(replyTo.id) : null,
      },
      {
        onSuccess: () => {
          setText('');
          setReplyTo(null);
        },
      },
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto pr-1">
        {commentsPending ? (
          <Skeleton className="h-20 w-full rounded-xl" />
        ) : topLevelComments.length === 0 ? (
          <EmptyState title="No comments yet" description="Start the conversation." />
        ) : (
          topLevelComments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUser={currentUser}
              onReply={setReplyTo}
            />
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-2 border-t border-border pt-3">
        {replyTo ? (
          <div className="flex items-center justify-between text-xs text-muted">
            <span>
              Replying to @{formatHandle(replyTo.user.username, currentUser, replyTo.user.id)}
            </span>
            <button
              type="button"
              aria-label="Cancel reply"
              onClick={() => setReplyTo(null)}
              className="inline-flex items-center gap-1 hover:text-fg"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <div className="flex items-center gap-2">
          <div className="flex-1">
            <Input
              label="Add a comment"
              hideLabel
              placeholder={
                replyTo
                  ? `Reply to @${formatHandle(replyTo.user.username, currentUser, replyTo.user.id)}...`
                  : 'Add a comment...'
              }
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            size="md"
            isLoading={createComment.isPending}
            disabled={!text.trim()}
          >
            Post
          </Button>
        </div>

        {createComment.isError ? (
          <p role="alert" className="text-xs text-danger">
            {getApiErrorMessage(createComment.error, 'Could not post comment.')}
          </p>
        ) : null}
      </form>
    </div>
  );
}
