import Link from "next/link";

type StateCardProps = {
  title: string;
  description: string;
  ctaHref?: string;
  ctaLabel?: string;
};

export function EmptyState({ title, description, ctaHref, ctaLabel }: StateCardProps) {
  return (
    <div className="flex min-h-[260px] items-center justify-center bg-transparent px-6 py-10">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-muted)] text-[var(--accent)]">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 6.5h16M7 11.5h10M9 16.5h6" />
          </svg>
        </div>
        <h3 className="mt-4 text-lg font-semibold tracking-tight text-[var(--foreground)]">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
        {ctaHref && ctaLabel ? (
          <Link
            href={ctaHref}
            className="mt-5 inline-flex rounded-2xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 active:scale-95"
          >
            {ctaLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}

export function ErrorState({ title, description, ctaHref, ctaLabel }: StateCardProps) {
  return (
    <div className="bg-transparent px-6 py-10">
      <div className="mx-auto max-w-xl rounded-[1.5rem] border border-rose-500/20 bg-rose-500/5 px-5 py-5 backdrop-blur-md">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 9v4m0 4h.01M10.3 3.9l-7 12.2A2 2 0 0 0 5 19h14a2 2 0 0 0 1.7-2.9l-7-12.2a2 2 0 0 0-3.4 0Z" />
            </svg>
          </div>
          <div>
            <h3 className="text-base font-semibold text-rose-400">{title}</h3>
            <p className="mt-2 text-sm leading-6 text-rose-300/80">{description}</p>
            {ctaHref && ctaLabel ? (
              <Link
                href={ctaHref}
                className="mt-4 inline-flex rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                {ctaLabel}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MetricCardSkeleton() {
  return (
    <article className="flex min-h-[204px] animate-pulse flex-col rounded-[1.75rem] border border-[var(--border)] bg-[var(--surface-strong)] px-5 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div className="h-4 w-28 rounded-full bg-slate-800" />
        <div className="h-6 w-14 rounded-full bg-slate-800" />
      </div>
      <div className="mt-8 h-10 w-20 rounded-xl bg-slate-800" />
      <div className="mt-auto pt-6">
        <div className="h-3 w-full rounded-full bg-slate-800" />
        <div className="mt-2 h-3 w-3/4 rounded-full bg-slate-800" />
      </div>
    </article>
  );
}

export function TableSkeleton({ columns = 3, rows = 4 }: { columns?: number; rows?: number }) {
  return (
    <div className="bg-transparent px-5 py-5">
      <div className="animate-pulse overflow-hidden rounded-2xl border border-[var(--border)]">
        <div className="grid gap-4 border-b border-[var(--border)] bg-[var(--surface-muted)] px-4 py-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }).map((_, index) => (
            <div key={`head-${index}`} className="h-3 rounded-full bg-slate-800" />
          ))}
        </div>
        <div className="space-y-0">
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <div
              key={`row-${rowIndex}`}
              className="grid gap-4 border-b border-[var(--border)] px-4 py-4 last:border-b-0 bg-[var(--surface)]"
              style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: columns }).map((_, columnIndex) => (
                <div key={`cell-${rowIndex}-${columnIndex}`} className="h-4 rounded-full bg-slate-800" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
