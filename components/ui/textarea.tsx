import * as React from "react";

import { cn } from "@/lib/utils";

interface TextareaProps extends React.ComponentProps<"textarea"> {
  error?: boolean;
}

function Textarea({ className, error, ...props }: TextareaProps) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-[44px] w-full rounded border border-border bg-surface px-4 py-2 text-body-md text-text placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-colors duration-150 ease-out resize-none",
        error
          ? "border-danger focus:border-danger focus:ring-danger/20"
          : "",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
