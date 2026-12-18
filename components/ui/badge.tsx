import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center gap-4 rounded-full border px-8 py-4 font-label text-label-md leading-4 whitespace-nowrap shrink-0 [&>svg]:size-3 transition-colors duration-150 ease-out",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground border-transparent",
        secondary:
          "bg-surface border-border text-text",
        outline:
          "bg-transparent border-border text-text",
        destructive:
          "bg-danger text-danger-foreground border-transparent",
        accent:
          "bg-accent text-on-accent border-transparent",
        subtle:
          "bg-surface-subtle border-transparent text-text-muted",
        "primary-subtle":
          "bg-primary-subtle text-on-primary-subtle border-transparent",
        "success-subtle":
          "bg-success-subtle text-on-success-subtle border-transparent",
        "warning-subtle":
          "bg-warning-subtle text-on-warning-subtle border-transparent",
        "danger-subtle":
          "bg-danger-subtle text-on-danger-subtle border-transparent",
        "info-subtle":
          "bg-info-subtle text-on-info-subtle border-transparent",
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
