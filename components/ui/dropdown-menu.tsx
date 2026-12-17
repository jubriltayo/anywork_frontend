"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

interface DropdownMenuProps {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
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
  align = "start",
  children,
  className,
}: DropdownMenuProps) {
  if (!open) return null;
  return (
    <div
      role="menu"
      className={cn(
        "modal-enter absolute z-50 mt-8 w-[224px] rounded-card border border-border bg-surface shadow-modal p-4",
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
      type="button"
      role="menuitem"
      onClick={(e) => {
        e.preventDefault();
        if (!disabled) onSelect?.();
      }}
      disabled={disabled}
      className={cn(
        "flex min-h-[44px] w-full cursor-pointer items-center gap-8 rounded-control px-12 py-8 text-left font-body text-body-md text-text transition-colors duration-150 ease-out",
        disabled
          ? "cursor-not-allowed opacity-50"
          : "hover:bg-surface-subtle hover:text-primary",
        className
      )}
    >
      {children}
    </button>
  );
}

function DropdownMenuSeparator({ className }: DropdownMenuSeparatorProps) {
  return <div role="separator" className={cn("my-4 h-px bg-border", className)} />;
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
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      onClick={(e) => {
        e.preventDefault();
        if (!disabled) onSelect();
      }}
      disabled={disabled}
      className={cn(
        "flex min-h-[44px] w-full cursor-pointer items-center gap-8 rounded-control px-12 py-8 text-left font-body text-body-md text-text transition-colors duration-150 ease-out",
        disabled ? "cursor-not-allowed opacity-50" : "hover:bg-surface-subtle",
        className
      )}
    >
      <span
        className={cn(
          "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-sm border border-border",
          checked ? "bg-primary text-primary-foreground" : "bg-surface"
        )}
        aria-hidden="true"
      >
        {checked && <Icon name="check" size={14} />}
      </span>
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
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      onClick={(e) => {
        e.preventDefault();
        if (!disabled) onSelect();
      }}
      disabled={disabled}
      className={cn(
        "flex min-h-[44px] w-full cursor-pointer items-center gap-8 rounded-control px-12 py-8 text-left font-body text-body-md text-text transition-colors duration-150 ease-out",
        disabled ? "cursor-not-allowed opacity-50" : "hover:bg-surface-subtle",
        className
      )}
    >
      <span
        className={cn(
          "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border-2 border-border",
          checked ? "border-primary" : "bg-surface"
        )}
        aria-hidden="true"
      >
        {checked && <span className="h-[8px] w-[8px] rounded-full bg-primary" />}
      </span>
      <span>{children}</span>
    </button>
  );
}

function DropdownMenuLabel({ children, className }: DropdownMenuLabelProps) {
  return (
    <span
      className={cn(
        "block px-12 py-8 font-label text-label-md text-text-muted",
        className
      )}
    >
      {children}
    </span>
  );
}

function DropdownMenuGroup({ children, className }: DropdownMenuGroupProps) {
  return <div className={cn(className)}>{children}</div>;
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
    <DropdownMenu align={align} className={className} open>
      {children}
    </DropdownMenu>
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
