import { EmptyState, ErrorState, Skeleton } from '@/components';
import { PostCard } from '@/features/post/components/PostCard';
import { usePostsQuery } from '@/features/post/hooks/usePosts';
import { getApiErrorMessage } from '@/lib/apiError';

export default function FeedPage() {
  const { data: posts, isPending, isError, error, refetch } = usePostsQuery();

  if (isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-96 w-full rounded-none sm:rounded-2xl" />
        <Skeleton className="h-96 w-full rounded-none sm:rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <ErrorState
        title="Could not load feed"
        message={getApiErrorMessage(error, 'Failed to fetch posts.')}
        onRetry={() => refetch()}
      />
    );
  }

  if (!posts || posts.length === 0) {
    return (
      <EmptyState
        title="No posts yet"
        description="Posts from you and creators you follow will appear here."
      />
    );
  }

  return (
    <div className="divide-y divide-border/50 sm:space-y-5 sm:divide-y-0">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
