import { ArrowLeft } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, ErrorState, Skeleton } from '@/components';
import { CommentsPanel } from '@/features/post/components/CommentsPanel';
import { PostCard } from '@/features/post/components/PostCard';
import { usePostDetailQuery } from '@/features/post/hooks/usePosts';
import { getApiErrorMessage } from '@/lib/apiError';

export default function PostDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: post, isPending, isError, error, refetch } = usePostDetailQuery(id);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" aria-label="Back" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Button>
        <h1 className="text-lg font-bold text-fg">Post</h1>
      </div>

      {isPending ? (
        <Skeleton className="h-96 w-full rounded-2xl" />
      ) : isError || !post ? (
        <ErrorState
          title="Post unavailable"
          message={getApiErrorMessage(error, 'Could not load post.')}
          onRetry={() => refetch()}
        />
      ) : (
        <>
          <PostCard post={post} isDetail />
          <section aria-label="Comments" className="pt-2">
            <CommentsPanel postId={id} />
          </section>
        </>
      )}
    </div>
  );
}
