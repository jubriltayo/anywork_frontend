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
  return (
    <React.Fragment>
      <span className="relative inline-block" data-tooltip={content}>
        {children}
        {open && (
          <div
            className={cn(
              "absolute z-50 mt-1 max-w-xs rounded-card border border-border bg-surface px-3 py-2 text-text text-xs shadow-modal animate-in fade-in zoom-in duration-200 pointer-events-none",
              className
            )}
            style={{ transform: "translateX(-50%)", left: "50%" }}
          >
            {content}
          </div>
        )}
      </span>
    </React.Fragment>
  );
}

export default Tooltip;
