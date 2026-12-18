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
  name?: string;
}

export function Radio({
  value,
  checked,
  onChange,
  label,
  disabled = false,
  className,
  name = "radio-group",
}: RadioProps) {
  return (
    <label
      className={cn(
        "flex min-h-[44px] items-center gap-8 rounded-control border px-16 py-8 font-body text-body-md cursor-pointer transition-colors duration-150 ease-out",
        checked ? "border-primary bg-primary-subtle" : "border-border bg-surface hover:border-primary",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        disabled={disabled}
        className="sr-only"
      />
      <span
        className={cn(
          "inline-flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          checked ? "border-primary" : "border-border"
        )}
      >
        <span
          className={cn(
            "block h-[10px] w-[10px] rounded-full bg-primary transition-opacity",
            checked ? "opacity-100" : "opacity-0"
          )}
        />
      </span>
      {label && <span className="text-text">{label}</span>}
    </label>
  );
}

export default Radio;
