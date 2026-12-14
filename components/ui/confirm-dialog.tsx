"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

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
}: ConfirmDialogProps) {
  return (
    <div className={cn("fixed inset-0 z-50", className)}>
      {open && (
        <>
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="bg-surface border border-border rounded-card shadow-modal w-full max-w-md p-6">
              <h3 className="text-text font-semibold text-lg mb-2">{title}</h3>
              {description && (
                <p className="text-text-muted text-sm mb-6">{description}</p>
              )}
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => onOpenChange(false)}
                  className="px-5 py-2.5 rounded-control text-sm font-medium text-text-muted hover:bg-muted transition-colors"
                >
                  {cancelLabel}
                </button>
                <button
                  onClick={onConfirm}
                  className={cn(
                    "px-5 py-2.5 rounded-control text-sm font-medium transition-colors",
                    danger
                      ? "bg-danger text-white hover:bg-danger/90"
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                  )}
                >
                  {confirmLabel}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default ConfirmDialog;
