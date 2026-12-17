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
  valueClassName?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  accent = false,
  trend,
  className,
  valueClassName,
}: StatCardProps) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-lg border p-16 shadow-sm bg-surface sm:p-24",
        accent
          ? "border-primary/30 bg-primary-subtle"
          : "border-border",
        className
      )}
    >
      <div className="flex flex-col gap-8">
        <div className="flex items-start justify-between gap-8 sm:gap-16">
          <div className="min-w-0">
            <p className="break-words font-label text-label-md tracking-normal text-text-muted sm:tracking-[0.2px]">
              {title}
            </p>
            <p
              className={cn(
                "mt-4 break-words font-mono text-[24px] leading-8 font-semibold text-text tracking-tight tabular-nums sm:text-[28px] sm:leading-9",
                valueClassName
              )}
            >
              {value}
            </p>
            {subtitle && (
              <p className="font-body text-body-xs text-text-muted mt-4">
                {subtitle}
              </p>
            )}
          </div>
          {icon && (
            <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-control bg-primary-subtle text-primary sm:h-44 sm:w-44">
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
