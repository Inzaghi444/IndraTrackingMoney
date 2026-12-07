import { PageSkeleton } from '@/components/shared/page-skeleton';

export default function CategoriesLoading() {
  return <PageSkeleton cards={0} rows={8} />;
}
