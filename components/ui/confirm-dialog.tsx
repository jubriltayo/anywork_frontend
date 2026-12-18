"use client";

import * as React from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  className?: string;
  danger?: boolean;
  loading?: boolean;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  className,
  danger = false,
  loading = false,
}: ConfirmDialogProps) {
  const titleId = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !loading) onOpenChange(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange, loading]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className={cn("fixed inset-0 z-[80]", className)}>
      <div
        className="drawer-overlay absolute inset-0 bg-text/40 dark:bg-black/60 backdrop-blur-sm"
        aria-hidden="true"
        onPointerDown={() => {
          if (!loading) onOpenChange(false);
        }}
      />
      <div className="absolute inset-0 flex items-center justify-center p-16">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="modal-enter relative w-full max-w-[420px] rounded-card border border-border bg-surface shadow-modal p-24"
        >
          <div className="flex items-start gap-16">
            <div
              className={cn(
                "flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full",
                danger
                  ? "bg-danger-subtle text-on-danger-subtle"
                  : "bg-primary-subtle text-on-primary-subtle"
              )}
              aria-hidden="true"
            >
              <Icon name={danger ? "warning" : "help"} size={22} />
            </div>
            <div className="min-w-0 flex-1">
              <h2
                id={titleId}
                className="font-title text-title-lg text-text"
              >
                {title}
              </h2>
              {description && (
                <p className="font-body text-body-md text-text-muted mt-8">
                  {description}
                </p>
              )}
            </div>
          </div>
          <div className="mt-24 flex flex-col-reverse sm:flex-row sm:justify-end gap-8">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              {cancelLabel}
            </Button>
            <Button
              type="button"
              variant={danger ? "danger" : "primary"}
              onClick={onConfirm}
              disabled={loading}
            >
              {loading ? "Working…" : confirmLabel}
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default ConfirmDialog;
