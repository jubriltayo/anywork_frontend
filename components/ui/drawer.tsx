"use client";

import * as React from "react";
import { createPortal } from "react-dom";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
  side?: "left" | "right";
}

export function Drawer({
  open,
  onOpenChange,
  children,
  className,
  side = "right",
}: DrawerProps) {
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
    <React.Fragment>
      <div
        className="drawer-overlay fixed inset-0 z-[60] bg-black/40 backdrop-blur-sm"
        aria-hidden="true"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) onOpenChange(false);
        }}
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "fixed inset-y-0 z-[61] bg-surface shadow-modal flex flex-col w-full max-w-[min(360px,88vw)] border-border",
          side === "left"
            ? "left-0 border-r drawer-enter-left"
            : "right-0 border-l drawer-enter-right",
          className
        )}
      >
        <div className="flex items-center justify-end p-8 border-b border-border">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="inline-flex items-center justify-center w-[44px] h-[44px] rounded-control text-text-muted hover:text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
            aria-label="Close menu"
          >
            <Icon name="close" size={22} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-16">{children}</div>
      </div>
    </React.Fragment>,
    document.body
  );
}

export default Drawer;
