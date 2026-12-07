import { PageSkeleton } from '@/components/shared/page-skeleton';

export default function BudgetsLoading() {
  return <PageSkeleton cards={0} rows={4} />;
}
