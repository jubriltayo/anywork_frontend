"use client";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  className,
}: PaginationProps) {
  if (pageCount <= 1) return null;

  const goTo = (p: number) => {
    if (p < 1 || p > pageCount || p === page) return;
    onPageChange(p);
  };

  const pageButton = (p: number) => (
    <button
      key={p}
      type="button"
      onClick={() => goTo(p)}
      aria-label={`Page ${p}`}
      aria-current={p === page ? "page" : undefined}
      className={cn(
        "flex items-center justify-center min-w-[44px] min-h-[44px] px-8 rounded-control font-label text-label-lg transition-colors duration-150 ease-out",
        p === page
          ? "bg-primary text-primary-foreground"
          : "text-text-muted hover:text-text hover:bg-surface-subtle"
      )}
    >
      {p}
    </button>
  );

  return (
    <nav
      className={cn(
        "flex flex-wrap items-center justify-between gap-16 pt-24 border-t border-border",
        className
      )}
      aria-label="Pagination"
    >
      <button
        type="button"
        onClick={() => goTo(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
        className={cn(
          "inline-flex items-center justify-center gap-8 min-h-[44px] px-16 rounded-control border border-border font-label text-label-lg transition-colors duration-150 ease-out disabled:opacity-50 disabled:pointer-events-none",
          page === 1
            ? "text-text-muted"
            : "text-text hover:border-primary hover:text-primary"
        )}
      >
        <Icon name="chevron_left" size={18} /> Previous
      </button>

      <div className="flex items-center gap-4">
        {pageCount <= 7 ? (
          Array.from({ length: pageCount }, (_, i) => pageButton(i + 1))
        ) : (
          <>
            {pageButton(1)}
            {page > 3 && <span className="px-4 text-text-muted">…</span>}
            {Array.from({ length: Math.min(3, pageCount - 2) }, (_, i) =>
              Math.max(2, page - 1 + i)
            )
              .filter((p, i, arr) => arr.indexOf(p) === i)
              .sort((a, b) => a - b)
              .map((p) =>
                p >= 2 && p <= pageCount - 1 ? pageButton(p) : null
              )}
            {page < pageCount - 2 && (
              <span className="px-4 text-text-muted">…</span>
            )}
            {pageButton(pageCount)}
          </>
        )}
      </div>

      <button
        type="button"
        onClick={() => goTo(page + 1)}
        disabled={page === pageCount}
        aria-label="Next page"
        className={cn(
          "inline-flex items-center justify-center gap-8 min-h-[44px] px-16 rounded-control border border-border font-label text-label-lg transition-colors duration-150 ease-out disabled:opacity-50 disabled:pointer-events-none",
          page === pageCount
            ? "text-text-muted"
            : "text-text hover:border-primary hover:text-primary"
        )}
      >
        Next <Icon name="chevron_right" size={18} />
      </button>
    </nav>
  );
}

export default Pagination;
