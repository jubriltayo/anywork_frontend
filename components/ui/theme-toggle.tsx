"use client";

import { useTheme } from "@/lib/theme-provider";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
}

/** Theme toggle matching the mockup's 44px icon button with dark/light glyph swap. */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { toggleTheme, resolved } = useTheme();
  const nextLabel = resolved === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={nextLabel}
      title={nextLabel}
      className={cn(
        "inline-flex items-center justify-center w-[44px] h-[44px] rounded text-text-muted hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 ease-out",
        className
      )}
    >
      <Icon name="dark_mode" size={20} className="dark:hidden" />
      <Icon name="light_mode" size={20} className="hidden dark:inline-block" />
    </button>
  );
}

export default ThemeToggle;
