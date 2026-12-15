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
  ...props
}: IconProps) {
  return (
    <span
      className={cn(
        "material-symbols-outlined",
        `font-[${weight}]`,
        size ? `text-[${typeof size === "number" ? size + "px" : size}]` : "",
        className
      )}
      {...props}
    >
      {name}
    </span>
  );
}

export default Icon;
