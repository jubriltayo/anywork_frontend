"use client";

import * as React from "react";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

interface ComboboxOption {
  id: string;
  label: string;
}

interface ComboboxProps {
  options: ComboboxOption[];
  value: string | string[] | null;
  onChange: (value: string | string[] | null) => void;
  placeholder?: string;
  multiple?: boolean;
  className?: string;
  label?: string;
}

export function Combobox({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  multiple = false,
  className,
  label = "Select options",
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const rootRef = React.useRef<HTMLDivElement>(null);

  const selectedIds = React.useMemo(() => {
    if (!value) return new Set<string>();
    return new Set(Array.isArray(value) ? value.map(String) : [String(value)]);
  }, [value]);

  const selected = React.useMemo(
    () => options.filter((o) => selectedIds.has(o.id)),
    [options, selectedIds]
  );

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(query.toLowerCase())
  );

  const toggle = (opt: ComboboxOption) => {
    if (multiple) {
      const next = new Set(selectedIds);
      if (next.has(opt.id)) next.delete(opt.id);
      else next.add(opt.id);
      onChange(Array.from(next));
      setQuery("");
      return;
    }
    onChange(selectedIds.has(opt.id) ? null : opt.id);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={rootRef} className={cn("relative w-full", className)}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex min-h-[44px] w-full items-center justify-between gap-8 rounded-control border border-border bg-surface px-16 py-8 text-left font-body text-body-md text-text transition-colors duration-150 ease-out focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20",
          open && "border-primary"
        )}
      >
        <span className={cn("truncate", selected.length === 0 && "text-text-muted")}>
          {selected.length > 0
            ? selected.map((o) => o.label).join(", ")
            : placeholder}
        </span>
        <Icon
          name="expand_more"
          size={20}
          className={cn(
            "text-text-muted transition-transform duration-150 ease-out",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="modal-enter absolute z-50 mt-8 w-full overflow-hidden rounded-card border border-border bg-surface shadow-modal">
          <div className="border-b border-border p-8">
            <div className="relative">
              <Icon
                name="search"
                size={18}
                className="pointer-events-none absolute left-12 top-1/2 -translate-y-1/2 text-text-muted"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                aria-label="Search options"
                className="min-h-[44px] w-full rounded-control border border-border bg-surface pl-[38px] pr-12 py-8 font-body text-body-md text-text placeholder:text-text-muted focus:border-primary focus:outline-none"
              />
            </div>
          </div>
          <div role="listbox" aria-multiselectable={multiple} className="max-h-[240px] overflow-y-auto p-4">
            {filtered.length === 0 ? (
              <p className="px-12 py-16 font-body text-body-md text-text-muted">
                No matching options
              </p>
            ) : (
              filtered.map((opt) => {
                const active = selectedIds.has(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onClick={() => toggle(opt)}
                    className={cn(
                      "flex min-h-[44px] w-full items-center justify-between gap-8 rounded-control px-12 py-8 text-left font-body text-body-md transition-colors duration-150 ease-out",
                      active
                        ? "bg-primary-subtle text-on-primary-subtle"
                        : "text-text hover:bg-surface-subtle"
                    )}
                  >
                    <span>{opt.label}</span>
                    {active && <Icon name="check" size={18} />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Combobox;
