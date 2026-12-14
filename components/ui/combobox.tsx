"use client";

import * as React from "react";
import { ChevronDown, Search, Plus, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComboboxOption {
  id: string;
  label: string;
}

interface ComboboxProps {
  options: ComboboxOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder?: string;
  multiple?: boolean;
  className?: string;
}

export function Combobox({
  options,
  value,
  onChange,
  placeholder = "Select…",
  multiple = false,
  className,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<ComboboxOption[]>([]);
  const [query, setQuery] = React.useState("");

  const selectedValue = value ? (Array.isArray(value) ? value : [value]) : [];
  const selectedIds = new Set(selectedValue.map(String));

  React.useEffect(() => {
    setSelected(options.filter((o) => selectedIds.has(o.id)));
  }, [options, selectedIds]);

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(query.toLowerCase())
  );

  const toggle = (opt: ComboboxOption) => {
    if (selectedIds.has(opt.id)) {
      selectedIds.delete(opt.id);
    } else {
      selectedIds.add(opt.id);
    }
    setOpen(false);
    onChange(multiple ? Array.from(selectedIds) : (String(opt.id) as any));
    setQuery("");
  };

  return (
    <div className={cn("relative w-full", className)}>
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex w-full items-center justify-between rounded-control border border-border bg-surface px-3 py-2 text-sm shadow-xs transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:opacity-50",
          open && "border-primary"
        )}
      >
        <span className="truncate">
          {selected.length > 0
            ? selected.map((o) => o.label).join(", ")
            : placeholder
        }
        </span>
        <ChevronDown
          className={cn("w-4 h-4 text-text-muted transition-transform", {
            "rotate-180": open,
          })}
        />
      </button>

      {open && (
        <div className="absolute z-50 mt-1 w-full rounded-card border border-border bg-surface shadow-modal max-h-60 overflow-y-auto">
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search"
                className="w-full pl-9 pr-3 py-1.5 rounded-control border border-border bg-transparent text-sm focus-visible:outline-none focus-visible:border-primary"
              />
            </div>
          </div>
          <div className="py-1">
            {filtered.map((opt) => (
              <button
                key={opt.id}
                onClick={() => toggle(opt)}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors",
                  selectedIds.has(opt.id)
                    ? "bg-primary/10 text-primary"
                    : "text-text hover:bg-muted"
                )}
              >
                <span>{opt.label}</span>
                {selectedIds.has(opt.id) && (
                  <span className="w-4 h-4 rounded-full bg-primary text-white flex items-center justify-center">
                    ✓
                  </span>
                )}
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="px-3 py-2 text-sm text-text-muted">No results</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Combobox;
