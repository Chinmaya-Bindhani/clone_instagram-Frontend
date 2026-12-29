import { motion } from 'framer-motion';
import { EmptyState, ErrorState, Skeleton } from '@/components';
import { PostCard } from '@/features/post/components/PostCard';
import { usePostsQuery } from '@/features/post/hooks/usePosts';
import { getApiErrorMessage } from '@/lib/apiError';

const listVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.22 } },
};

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
    <motion.div
      variants={listVariants}
      initial="hidden"
      animate="show"
      className="divide-y divide-border/50 sm:space-y-5 sm:divide-y-0"
    >
      {posts.map((post) => (
        <motion.div key={post.id} variants={itemVariants}>
          <PostCard post={post} />
        </motion.div>
      ))}
    </motion.div>
  );
}
