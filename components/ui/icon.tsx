"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string;
  size?: number | string;
  weight?: "100" | "200" | "300" | "400" | "500" | "600" | "700";
}

export function Icon({
  name,
  size,
  className,
  weight = "400",
  style,
  ...props
}: IconProps) {
  const fontSize = size ? (typeof size === "number" ? `${size}px` : size) : undefined;
  return (
    <span
      className={cn("material-symbols-outlined leading-none shrink-0", className)}
      style={{
        fontVariationSettings: `'FILL' 0, 'wght' ${weight}, 'GRAD' 0, 'opsz' 24`,
        fontSize,
        lineHeight: 1,
        ...style,
      }}
      aria-hidden="true"
      {...props}
    >
      {name}
    </span>
  );
}

export default Icon;
