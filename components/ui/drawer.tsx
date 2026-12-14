"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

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
  return (
    <React.Fragment>
      {open && (
        <>
          <div
            className={cn(
              "fixed inset-0 z-40 bg-black/30 backdrop-blur-sm transition-opacity",
              className
            )}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) onOpenChange(false);
            }}
          />
          <div
            className={cn(
              `fixed inset-y-0 z-50 bg-surface border-${
                side === "left" ? "r" : "l"
              } border-border shadow-modal flex flex-col w-full max-w-[80vw] max-h-full transition-transform`,
              side === "left" ? "left-0 -translate-x-full open:translate-x-0" : "right-0 -translate-x-full open:translate-x-0",
              className
            )}
          >
            <div className="flex h-full flex-col overflow-y-auto">
              <div className="flex items-center justify-between p-6 border-b border-border bg-surface/50">
                <button
                  onClick={() => onOpenChange(false)}
                  className="flex items-center justify-center p-2 rounded-md text-text-muted hover:text-text hover:bg-muted transition-colors"
                  aria-label="Close drawer"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">{children}</div>
            </div>
          </div>
        </>
      )}
    </React.Fragment>
  );
}

export default Drawer;
