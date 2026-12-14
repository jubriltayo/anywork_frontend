"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

export function Modal({
  open,
  onOpenChange,
  children,
  className,
}: ModalProps) {
  return (
    <React.Fragment>
      {open && (
        <>
          <div
            className={cn(
              "fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity",
              className
            )}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget) onOpenChange(false);
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <div className="bg-surface border border-border rounded-card shadow-modal w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden">
                {children}
              </div>
            </div>
          </div>
        </>
      )}
    </React.Fragment>
  );
}

export interface ModalHeaderProps {
  title: string;
  description?: string;
}

export function ModalHeader({ title, description }: ModalHeaderProps) {
  return (
    <div className="px-6 py-5">
      <h2 className="text-text font-semibold text-lg tracking-tight">{title}</h2>
      {description && (
        <p className="text-text-muted text-sm mt-1">{description}</p>
      )}
    </div>
  );
}

export interface ModalFooterProps {
  children: React.ReactNode;
}

export function ModalFooter({ children }: ModalFooterProps) {
  return (
    <div className="flex justify-end gap-2 p-5 border-t border-border bg-surface/50">
      {children}
    </div>
  );
}
