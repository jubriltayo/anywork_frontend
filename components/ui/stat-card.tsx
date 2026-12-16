import * as React from "react";

import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  accent?: boolean;
  trend?: { label: string; value: number; positive: boolean };
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  accent = false,
  trend,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border p-24 shadow-sm bg-surface",
        accent
          ? "border-primary/30 bg-primary-subtle"
          : "border-border",
        className
      )}
    >
      <div className="flex flex-col gap-8">
        <div className="flex items-start justify-between gap-16">
          <div className="min-w-0">
            <p className="font-label text-label-md text-text-muted">{title}</p>
            <p className="font-mono text-[28px] leading-9 font-semibold text-text tracking-tight tabular-nums mt-4">
              {value}
            </p>
            {subtitle && (
              <p className="font-body text-body-xs text-text-muted mt-4">
                {subtitle}
              </p>
            )}
          </div>
          {icon && (
            <div className="w-44 h-44 rounded-control bg-primary-subtle text-primary flex items-center justify-center shrink-0">
              {icon}
            </div>
          )}
        </div>
        {trend && (
          <div className="flex items-center gap-4">
            <span
              className={cn(
                "font-label text-label-md",
                trend.positive ? "text-success" : "text-danger"
              )}
            >
              {trend.positive ? "+" : "-"}
              {trend.value}%
            </span>
            <span className="font-body text-body-xs text-text-muted">
              {trend.label}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default StatCard;
