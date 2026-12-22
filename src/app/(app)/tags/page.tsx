import Link from 'next/link';
import { Hash } from 'lucide-react';
import { requireUser } from '@/lib/session';
import { listTags } from '@/server/queries/tags';
import { EmptyState } from '@/components/shared/empty-state';
import { TagRowActions } from '@/components/tags/tag-row-actions';

export const metadata = { title: 'Tag' };

export default async function TagsPage() {
  const user = await requireUser();
  const tags = await listTags(user.id);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-semibold sm:text-xl">Tag</h1>
        <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
          Label bebas untuk mengelompokkan transaksi lintas kategori
        </p>
      </div>

      {tags.length === 0 ? (
        <EmptyState
          icon={<Hash className="size-5" strokeWidth={1.75} />}
          title="Belum ada tag"
          description="Tag dibuat otomatis saat kamu menambahkan tag di sebuah transaksi. Misalnya #liburan-bali atau #client-a."
          action={
            <Link
              href="/transactions?new=1"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Catat transaksi bertag
            </Link>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between gap-3 border-b border-border px-3.5 py-2">
            <p className="text-xs text-muted-foreground">
              <span className="tabular">{tags.length}</span> tag
            </p>
            <p className="text-[11px] text-muted-foreground">Klik jumlah untuk melihat transaksinya</p>
          </div>

          <ul>
            {tags.map((tag, idx) => (
              <li key={tag.id} className={idx > 0 ? 'border-t border-border' : undefined}>
                <div className="flex items-center gap-3 px-3.5 py-2.5">
                  <Hash className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} />
                  <span className="min-w-0 flex-1 truncate text-sm">{tag.name}</span>

                  <Link
                    href={`/transactions?tag=${encodeURIComponent(tag.name)}&preset=all`}
                    className="tabular shrink-0 rounded-md px-2 py-0.5 text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    aria-label={`Lihat ${tag.usage} transaksi bertag ${tag.name}`}
                  >
                    {tag.usage}
                  </Link>

                  <TagRowActions id={tag.id} name={tag.name} usage={tag.usage} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
