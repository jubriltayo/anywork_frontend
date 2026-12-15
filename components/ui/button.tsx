"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 min-h-[44px] rounded border bg-transparent px-4 py-2 text-sm font-medium transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground border border-transparent hover:bg-primary-hover dark:hover:bg-primary-hover focus-visible:ring-primary/20",
        secondary:
          "bg-surface border border-border text-text hover:bg-surface-subtle dark:hover:bg-dark-surface-subtle focus-visible:ring-ring/50",
        ghost:
          "hover:bg-surface-subtle dark:hover:bg-dark-surface-subtle text-text focus-visible:ring-ring/50",
        danger:
          "bg-danger text-danger-foreground border border-transparent hover:bg-danger/90 focus-visible:ring-danger/20",
        outline:
          "border border-border text-text hover:bg-surface-subtle hover:text-text focus-visible:ring-ring/50",
      },
      size: {
        sm: "h-8 px-3 text-label-sm",
        md: "h-10 px-4 text-label-lg",
        lg: "h-12 px-6 text-label-lg",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
