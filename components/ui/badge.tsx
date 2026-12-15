import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-full border px-3 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 transition-colors duration-150 ease-out",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground border border-transparent hover:bg-primary/90",
        secondary:
          "bg-surface border border-border text-text hover:bg-surface-subtle",
        outline:
          "border border-border text-text hover:bg-surface-subtle",
        destructive:
          "bg-danger text-danger-foreground border border-transparent hover:bg-danger/90",
        accent:
          "bg-accent text-accent-foreground border border-transparent hover:bg-accent/90",
        subtle:
          "bg-surface-subtle border border-border text-text-muted hover:bg-surface/50",
        "primary-subtle":
          "bg-primary-subtle text-primary-foreground border border-transparent",
        "success-subtle":
          "bg-success-subtle text-success-foreground border border-transparent",
        "warning-subtle":
          "bg-warning-subtle text-warning-foreground border border-transparent",
        "danger-subtle":
          "bg-danger-subtle text-danger-foreground border border-transparent",
        "info-subtle":
          "bg-info-subtle text-info-foreground border border-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
