import Link from "next/link";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: { label: string; href: string };
  icon?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-20 px-6 text-center rounded-card border border-border bg-surface shadow-soft",
        className
      )}
    >
      {icon && (
        <div className="w-16 h-16 rounded-xl bg-primary/10 flex items-center justify-center mb-4 text-primary">
          {icon}
        </div>
      )}
      <h3 className="text-text font-semibold text-lg mb-2">{title}</h3>
      {description && (
        <p className="text-text-muted text-sm max-w-xs mb-6">{description}</p>
      )}
      {action && (
        <Link href={action.href} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-control border text-sm font-medium text-primary border-primary hover:bg-primary hover:text-primary-foreground transition-colors">
          {action.label}
        </Link>
      )}
    </div>
  );
}

export default EmptyState;
