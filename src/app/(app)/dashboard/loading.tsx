import { Skeleton } from '@/components/ui/skeleton';
import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton';

export default function DashboardLoading() {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-3 w-52 max-w-full" />
        </div>
        <Skeleton className="hidden h-9 w-20 rounded-lg sm:block" />
      </div>
      <DashboardSkeleton />
    </div>
  );
}
