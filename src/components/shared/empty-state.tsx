import { cn } from '@/lib/utils';
import { EmptyIllustration } from '@/components/shared/empty-illustration';

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  illustrationKind,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  /** Ilustrasi SVG animasi (Fase 2). Jika ada, icon diabaikan. */
  illustrationKind?: 'receipt' | 'chart' | 'budget' | 'search';
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-border bg-card px-6 py-10 text-center',
        className,
      )}
    >
      {illustrationKind ? (
        <div className="mb-3">
          <EmptyIllustration kind={illustrationKind} />
        </div>
      ) : (
        icon && <div className="mb-2.5 text-muted-foreground">{icon}</div>
      )}
      <p className="text-sm font-medium">{title}</p>
      {description && (
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
