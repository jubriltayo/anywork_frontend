import Link from "next/link";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: { label: string; href?: string; onClick?: () => void };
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
  const actionClassName =
    "inline-flex items-center justify-center min-h-[44px] gap-8 px-24 py-8 rounded-control border border-primary text-primary font-label text-label-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-150 ease-out";

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-48 px-24 text-center rounded-card border border-border bg-surface shadow-sm",
        className
      )}
    >
      {icon && (
        <div className="w-48 h-48 rounded-full bg-primary-subtle flex items-center justify-center mb-16 text-on-primary-subtle">
          {icon}
        </div>
      )}
      <h3 className="font-title text-title-md text-text mb-8">{title}</h3>
      {description && (
        <p className="font-body text-body-md text-text-muted max-w-md mb-24">
          {description}
        </p>
      )}
      {action &&
        (action.onClick ? (
          <button type="button" onClick={action.onClick} className={actionClassName}>
            {action.label}
          </button>
        ) : action.href ? (
          <Link href={action.href} className={actionClassName}>
            {action.label}
          </Link>
        ) : null)}
    </div>
  );
}

export default EmptyState;
