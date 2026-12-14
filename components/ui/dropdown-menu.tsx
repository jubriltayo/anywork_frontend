"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface DropdownMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  align?: "start" | "end";
  children: React.ReactNode;
  className?: string;
}

interface DropdownMenuItemProps {
  onSelect?: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}

interface DropdownMenuSeparatorProps {
  className?: string;
}

interface DropdownMenuCheckboxItemProps {
  checked: boolean;
  onSelect: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}

interface DropdownMenuRadioItemProps {
  checked: boolean;
  onSelect: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  className?: string;
}

interface DropdownMenuLabelProps {
  children: React.ReactNode;
  className?: string;
}

interface DropdownMenuGroupProps {
  children: React.ReactNode;
  className?: string;
}

interface DropdownMenuPortalProps {
  children: React.ReactNode;
}

interface DropdownMenuContentProps {
  align?: "start" | "end";
  className?: string;
  children: React.ReactNode;
}

function DropdownMenu({
  open,
  onOpenChange,
  align = "start",
  children,
  className,
}: DropdownMenuProps) {
  if (!open) return null;
  return (
    <div
      className={cn(
        "absolute z-50 mt-2 w-56 rounded-card border border-border bg-surface shadow-modal p-1",
        align === "end" ? "right-0" : "left-0",
        className
      )}
    >
      {children}
    </div>
  );
}

function DropdownMenuItem({
  onSelect,
  disabled = false,
  children,
  className,
}: DropdownMenuItemProps) {
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        if (!disabled) onSelect?.();
      }}
      disabled={disabled}
      className={cn(
        "flex w-full cursor-pointer items-center rounded-md px-3 py-2 text-sm text-text transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
        disabled ? "text-text-muted" : "hover:bg-muted hover:text-text",
        className
      )}
    >
      {children}
    </button>
  );
}

function DropdownMenuSeparator({ className }: DropdownMenuSeparatorProps) {
  return (
    <div
      className={cn(
        "mx-1 h-px bg-border my-1",
        className
      )}
    />
  );
}

function DropdownMenuCheckboxItem({
  checked,
  onSelect,
  disabled = false,
  children,
  className,
}: DropdownMenuCheckboxItemProps) {
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        if (!disabled) onSelect();
      }}
      disabled={disabled}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors disabled:opacity-50",
        disabled ? "text-text-muted" : "hover:bg-muted hover:text-text",
        className
      )}
    >
      <span className={cn(
        "shrink-0 rounded-sm flex items-center justify-center w-5 h-5 border border-ring",
        checked ? "bg-primary" : "bg-transparent"
      )} />
      <span>{children}</span>
    </button>
  );
}

function DropdownMenuRadioItem({
  checked,
  onSelect,
  disabled = false,
  children,
  className,
}: DropdownMenuRadioItemProps) {
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        if (!disabled) onSelect();
      }}
      disabled={disabled}
      className={cn(
        "flex w-full cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors disabled:opacity-50",
        disabled ? "text-text-muted" : "hover:bg-muted hover:text-text",
        className
      )}
    >
      <span className={cn(
        "shrink-0 rounded-full w-5 h-5 border border-ring",
        checked ? "bg-primary" : "bg-transparent"
      )} />
      <span>{children}</span>
    </button>
  );
}

function DropdownMenuLabel({ children, className }: DropdownMenuLabelProps) {
  return (
    <span
      className={cn(
        "px-3 py-1.5 text-xs font-semibold text-text-muted",
        className
      )}
    >
      {children}
    </span>
  );
}

function DropdownMenuGroup({ children, className }: DropdownMenuGroupProps) {
  return (
    <div className={cn(className)}>{children}</div>
  );
}

function DropdownMenuPortal({ children }: DropdownMenuPortalProps) {
  return <>{children}</>;
}

function DropdownMenuContent({
  align,
  className,
  children,
}: DropdownMenuContentProps) {
  return (
    <DropdownMenu
      align={align}
      className={className}
      children={children}
      open={true}
      onOpenChange={() => {}}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuContent,
};
