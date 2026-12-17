"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface SkeletonProps {
  className?: boolean | string;
}

function Skeleton({
  className,
  ...props
}: SkeletonProps & Omit<React.ComponentProps<"div">, "className">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "animate-pulse rounded-control bg-surface-subtle",
        typeof className === "boolean" ? "" : className
      )}
      {...props}
    />
  );
}

export { Skeleton };
