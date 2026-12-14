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
        "rounded-card border bg-surface p-5 shadow-soft",
        accent
          ? "border-primary/20 bg-primary/5"
          : "border-border",
        className
      )}
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-text-muted text-sm font-medium">{title}</p>
            <p className="text-text font-black text-3xl tracking-tight font-display">
              {value}
            </p>
            {subtitle && (
              <p className="text-text-muted text-xs mt-1">{subtitle}</p>
            )}
          </div>
          {icon && (
            <div className="rounded-lg p-2.5 text-primary">
              {icon}
            </div>
          )}
        </div>
        {trend && (
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "text-xs font-semibold",
                trend.positive ? "text-success" : "text-danger"
              )}
            >
              {trend.positive ? "+" : "-"}
              {trend.value}%
            </span>
            <span className="text-text-muted text-xs">{trend.label}</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default StatCard;
