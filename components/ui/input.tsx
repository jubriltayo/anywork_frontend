import * as React from "react";

import { cn } from "@/lib/utils";

interface InputProps extends React.ComponentProps<"input"> {
  error?: boolean;
}

function Input({ className, type, error, ...props }: InputProps) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "min-h-[44px] w-full rounded-control border border-border bg-surface px-16 py-8 text-body-md text-text placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-150 ease-out disabled:cursor-not-allowed disabled:opacity-50",
        error
          ? "border-danger focus:border-danger focus:ring-danger/20"
          : "",
        className
      )}
      {...props}
    />
  );
}

export { Input };
