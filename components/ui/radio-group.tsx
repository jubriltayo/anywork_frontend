"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface RadioProps {
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
  className?: string;
}

export function Radio({
  value,
  checked,
  onChange,
  label,
  disabled = false,
  className,
}: RadioProps) {
  return (
    <label
      className={cn(
        "flex items-center gap-2 rounded-control border px-3 py-2 text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
        checked ? "border-primary bg-primary/5" : "border-border",
        className
      )}
    >
      <input
        type="radio"
        name="radio-group"
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        disabled={disabled}
        className="sr-only peer size-4 shrink-0 rounded-sm border-ring text-primary"
      />
      <span className="inline-flex h-5 w-5 shrink-0 rounded-full border-2 transition-all">
        <span className={cn(
          "block h-2.5 w-2.5 rounded-full bg-primary transition-all",
          checked ? "opacity-100 scale-100" : "opacity-0 scale-0"
        )} />
      </span>
      {label && <span>{label}</span>}
    </label>
  );
}

export default Radio;
