"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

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

  return (
    <nav
      className={cn("flex items-center justify-center gap-1", className)}
      aria-label="Pagination"
    >
      <button
        onClick={() => goTo(page - 1)}
        disabled={page === 1}
        aria-label="Previous page"
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-control border text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none",
          page === 1 ? "border-border text-text-muted" : "border-border text-text hover:bg-primary hover:text-primary-foreground"
        )}
      >
        <ChevronLeft className="w-4 h-4" /> Previous
      </button>

      {pageCount <= 7 ? (
        Array.from({ length: pageCount }, (_, i) => i + 1).map((p) => (
          <button
            key={p}
            onClick={() => goTo(p)}
            aria-label={`Page ${p}`}
            className={cn(
              "flex w-8 items-center justify-center py-2 rounded-control text-sm font-medium transition-colors",
              p === page
                ? "bg-primary text-primary-foreground"
                : "text-text-muted hover:text-text hover:bg-muted"
            )}
          >
            {p}
          </button>
        ))
      ) : (
        <>
          <button
            onClick={() => goTo(1)}
            className={cn(
              "flex w-8 items-center justify-center py-2 rounded-control text-sm font-medium transition-colors",
              page === 1
                ? "bg-primary text-primary-foreground"
                : "text-text-muted hover:text-text hover:bg-muted"
            )}
          >
            1
          </button>
          {page > 3 && (
            <span className="px-2 py-2 text-text-muted text-sm">...</span>
          )}
          {Array.from(
            { length: Math.min(3, pageCount - 2) },
            (_, i) => Math.max(2, page - 1 + i)
          )
            .filter((p, i, arr) => arr.indexOf(p) === i)
            .sort((a, b) => a - b)
            .map((p) => {
              if (p < 2 || p > pageCount - 1) return null;
              return (
                <button
                  key={p}
                  onClick={() => goTo(p)}
                  className={cn(
                    "flex w-8 items-center justify-center py-2 rounded-control text-sm font-medium transition-colors",
                    p === page
                      ? "bg-primary text-primary-foreground"
                      : "text-text-muted hover:text-text hover:bg-muted"
                  )}
                >
                  {p}
                </button>
              );
            })}
          {page < pageCount - 2 && (
            <span className="px-2 py-2 text-text-muted text-sm">...</span>
          )}
          <button
            onClick={() => goTo(pageCount)}
            className={cn(
              "flex w-8 items-center justify-center py-2 rounded-control text-sm font-medium transition-colors",
              page === pageCount
                ? "bg-primary text-primary-foreground"
                : "text-text-muted hover:text-text hover:bg-muted"
            )}
          >
            {pageCount}
          </button>
        </>
      )}

      <button
        onClick={() => goTo(page + 1)}
        disabled={page === pageCount}
        aria-label="Next page"
        className={cn(
          "flex items-center gap-2 px-4 py-2 rounded-control border text-sm font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none",
          page === pageCount ? "border-border text-text-muted" : "border-border text-text hover:bg-primary hover:text-primary-foreground"
        )}
      >
        Next <ChevronRight className="w-4 h-4" />
      </button>
    </nav>
  );
}

export default Pagination;
