import { PageSkeleton } from '@/components/shared/page-skeleton';

export default function TransactionsLoading() {
  return <PageSkeleton cards={2} rows={7} />;
}
