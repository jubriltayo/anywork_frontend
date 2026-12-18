"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

interface SelectProps extends React.ComponentProps<"select"> {
  error?: boolean;
}

function Select({ className, error, ...props }: SelectProps) {
  return (
    <select
      data-slot="select"
      className={cn(
        "min-h-[44px] w-full cursor-pointer rounded-control border border-border bg-surface px-16 py-8 pr-32 text-body-md text-text focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-50",
        error
          ? "border-danger focus:border-danger focus:ring-danger/20"
          : "",
        className
      )}
      {...props}
    />
  );
}

export { Select };
