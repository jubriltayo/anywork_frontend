"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface TooltipProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
  content: string;
  className?: string;
}

export function Tooltip({
  open = false,
  onOpenChange,
  children,
  content,
  className,
}: TooltipProps) {
  const id = React.useId();
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => onOpenChange?.(true)}
      onMouseLeave={() => onOpenChange?.(false)}
      onFocus={() => onOpenChange?.(true)}
      onBlur={() => onOpenChange?.(false)}
      aria-describedby={open ? id : undefined}
    >
      {children}
      {open && (
        <span
          id={id}
          role="tooltip"
          className={cn(
            "drawer-enter-right absolute left-1/2 bottom-full z-50 mb-8 -translate-x-1/2 max-w-[240px] whitespace-nowrap rounded-control border border-border bg-surface px-12 py-8 font-label-sm text-label-sm text-text shadow-modal pointer-events-none",
            className
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}

export default Tooltip;
