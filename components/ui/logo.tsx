"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

const MARK_WIDTH = 32;
const MARK_HEIGHT = 32;

const logoMark = (
  <svg
    width={MARK_WIDTH}
    height={MARK_HEIGHT}
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M4 28 16 4 28 28"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10 16h12"
      stroke="currentColor"
      strokeWidth={2.6}
      strokeLinecap="round"
    />
    <circle cx={10} cy={16} r={1.7} fill="currentColor" />
    <circle cx={22} cy={16} r={1.7} fill="currentColor" />
  </svg>
);

interface LogoProps {
  variant?: "full" | "mark";
  size?: number;
  className?: string;
  title?: string;
}

export function Logo({
  variant = "full",
  size = 40,
  className,
  title,
}: LogoProps) {
  const markSize = size;
  const wordmarkFontSize = Math.max(14, Math.round(size * 0.5));
  const gap = Math.max(6, Math.round(size * 0.14));

  return (
    <span
      className={cn("inline-flex items-center", className)}
    >
      {title && <span className="sr-only">{title}</span>}
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          width: variant === "full" ? markSize : undefined,
          height: markSize,
          marginRight: variant === "full" ? gap : 0,
        }}
        className="shrink-0"
      >
        {logoMark}
      </span>
      {variant === "full" && (
        <span
          className="font-display text-primary text-sm"
          style={{
            fontSize: wordmarkFontSize,
            letterSpacing: "-0.02em",
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          Anywork
        </span>
      )}
    </span>
  );
}
