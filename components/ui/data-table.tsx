import * as React from "react";

import { cn } from "@/lib/utils";

interface DataTableProps<T> {
  columns: { key: keyof T; label: string }[];
  data: T[];
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  loading,
  emptyMessage = "No records found",
  className,
}: DataTableProps<T>) {
  if (loading) {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-card border border-border bg-surface shadow-soft",
          className
        )}
      >
        <div className="space-y-12 p-24">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-[44px] animate-pulse rounded-control bg-surface-subtle"
            />
          ))}
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-card border border-border bg-surface shadow-soft",
          className
        )}
      >
        <p className="px-24 py-48 text-center font-body text-body-md text-text-muted">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-x-auto rounded-card border border-border bg-surface shadow-soft",
        className
      )}
    >
      <table className="w-full text-left">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={String(col.key)}
                scope="col"
                className="whitespace-nowrap border-b border-border bg-surface-subtle/60 px-24 py-12 font-label text-label-md uppercase tracking-wide text-text-muted"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((row, i) => (
            <tr key={i} className="transition-colors duration-150 ease-out hover:bg-surface-subtle/50">
              {columns.map((col) => (
                <td
                  key={String(col.key)}
                  className="px-24 py-16 font-body text-body-md text-text"
                >
                  {String(row[col.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
