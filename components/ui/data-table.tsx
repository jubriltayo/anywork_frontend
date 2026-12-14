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
      <div className={cn("rounded-card border border-border bg-surface shadow-soft overflow-hidden", className)}>
        <div className="p-4 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-card border border-border bg-surface/50" />
          ))}
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className={cn("rounded-card border border-border bg-surface shadow-soft overflow-hidden", className)}>
        <div className="p-8 text-center">
          <p className="text-text-muted text-sm">{emptyMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-card border border-border bg-surface shadow-soft overflow-hidden",
        className
      )}
    >
      <table className="w-full text-left">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={String(col.key)}
                className="px-4 py-3 text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-border bg-surface/50"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {data.map((row, i) => (
            <tr key={i} className="hover:bg-surface/50 transition-colors">
              {columns.map((col) => (
                <td
                  key={String(col.key)}
                  className="px-4 py-3 text-sm text-text border-b border-border"
                >
                  {String(row[col.key])}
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
