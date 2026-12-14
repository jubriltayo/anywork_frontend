import { RefreshCw } from "lucide-react";

import { cn } from "@/lib/utils";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  description,
  onRetry,
  retryLabel = "Try again",
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center py-20 px-6 text-center rounded-card border border-border bg-surface shadow-soft",
        className
      )}
    >
      <div className="w-12 h-12 rounded-full bg-danger/10 flex items-center justify-center mb-4 text-danger">
        <RefreshCw className="w-5 h-5" />
      </div>
      <h3 className="text-text font-semibold text-lg mb-2">{title}</h3>
      {description && (
        <p className="text-text-muted text-sm max-w-xs mb-6">{description}</p>
      )}
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-control border text-sm font-medium text-primary border-primary hover:bg-primary hover:text-primary-foreground transition-colors"
        >
          <RefreshCw className="w-4 h-4" /> {retryLabel}
        </button>
      )}
    </div>
  );
}

export default ErrorState;
