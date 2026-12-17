"use client";

import * as React from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
  labelledBy?: string;
}

export function Modal({
  open,
  onOpenChange,
  children,
  className,
  labelledBy,
}: ModalProps) {
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onOpenChange]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-16">
      <div
        className="drawer-overlay absolute inset-0 bg-text/40 dark:bg-black/60 backdrop-blur-sm"
        aria-hidden="true"
        onPointerDown={() => onOpenChange(false)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={cn(
          "modal-enter relative flex max-h-[90vh] w-full max-w-[560px] flex-col overflow-hidden rounded-card border border-border bg-surface shadow-modal",
          className
        )}
      >
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          aria-label="Close dialog"
          className="absolute right-8 top-8 inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-text-muted hover:bg-surface-subtle hover:text-text transition-colors duration-150 ease-out"
        >
          <Icon name="close" size={20} />
        </button>
        {children}
      </div>
    </div>,
    document.body
  );
}

export interface ModalHeaderProps {
  title: string;
  description?: string;
  id?: string;
}

export function ModalHeader({ title, description, id }: ModalHeaderProps) {
  return (
    <div className="px-24 pb-16 pt-24 pr-56 border-b border-border">
      <h2 id={id} className="font-title text-title-lg text-text">
        {title}
      </h2>
      {description && (
        <p className="font-body text-body-md text-text-muted mt-4">
          {description}
        </p>
      )}
    </div>
  );
}

export interface ModalFooterProps {
  children: React.ReactNode;
}

export function ModalFooter({ children }: ModalFooterProps) {
  return (
    <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-8 px-24 py-16 border-t border-border bg-surface-subtle/50">
      {children}
    </div>
  );
}

export default Modal;
