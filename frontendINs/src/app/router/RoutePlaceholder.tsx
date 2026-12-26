import { EmptyState } from '@/components';

interface RoutePlaceholderProps {
  title: string;
  description: string;
}

export default function RoutePlaceholder({ title, description }: RoutePlaceholderProps) {
  return <EmptyState title={title} description={description} />;
}
