"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-8 min-h-[44px] rounded-control border font-label whitespace-nowrap transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-foreground border-transparent hover:bg-primary-hover",
        secondary:
          "bg-surface text-text border-border hover:border-primary hover:text-primary",
        ghost:
          "bg-transparent text-text border-transparent hover:bg-surface-subtle",
        danger:
          "bg-danger text-danger-foreground border-transparent hover:bg-danger/90",
        outline:
          "bg-transparent text-text border-border hover:bg-surface-subtle",
        accent:
          "bg-accent text-on-accent border-transparent hover:bg-accent/90",
      },
      size: {
        sm: "px-16 py-8 text-label-md",
        md: "px-24 py-8 text-label-lg",
        lg: "px-32 py-12 text-label-lg",
        icon: "w-[44px] h-[44px] p-0",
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
