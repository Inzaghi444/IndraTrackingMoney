import { PageSkeleton } from '@/components/shared/page-skeleton';

export default function WalletsLoading() {
  return <PageSkeleton cards={1} rows={4} />;
}
