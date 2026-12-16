import Link from "next/link";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  action?: { label: string; href: string };
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  description,
  onRetry,
  retryLabel = "Try again",
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center py-48 px-24 text-center rounded-card border border-border bg-surface shadow-sm",
        className
      )}
    >
      <div className="w-48 h-48 rounded-full bg-danger-subtle flex items-center justify-center mb-16 text-on-danger-subtle">
        <Icon name="error" size={24} />
      </div>
      <h3 className="font-title text-title-md text-text mb-8">{title}</h3>
      {description && (
        <p className="font-body text-body-md text-text-muted max-w-md mb-24">
          {description}
        </p>
      )}
      {action && (
        <Link
          href={action.href}
          className="inline-flex items-center justify-center min-h-[44px] gap-8 px-24 py-8 rounded-control bg-primary text-primary-foreground hover:bg-primary-hover font-label text-label-lg transition-colors duration-150 ease-out"
        >
          {action.label}
          <Icon name="arrow_forward" size={18} />
        </Link>
      )}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center min-h-[44px] gap-8 px-24 py-8 rounded-control border border-primary text-primary font-label text-label-lg hover:bg-primary hover:text-primary-foreground transition-colors duration-150 ease-out"
        >
          <Icon name="refresh" size={18} /> {retryLabel}
        </button>
      )}
    </div>
  );
}

export default ErrorState;
