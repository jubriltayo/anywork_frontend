"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
  disabled?: boolean;
}

export function Switch({
  checked,
  onChange,
  className,
  disabled = false,
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      disabled={disabled}
      className={cn(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-150 ease-out",
        className
      )}
      style={{ width: 44, height: 44 }}
    >
      <span
        className={cn(
          "relative inline-flex h-[24px] w-[44px] items-center rounded-full border-2 transition-colors duration-150 ease-out",
          checked ? "bg-primary border-primary" : "bg-surface-subtle border-border"
        )}
      >
        <span
          className={cn(
            "inline-block h-[20px] w-[20px] rounded-full bg-white shadow-sm transition-transform duration-150 ease-out",
            checked ? "translate-x-[20px]" : "translate-x-0"
          )}
        />
      </span>
    </button>
  );
}

export default Switch;
