"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Icon } from "@/components/ui/icon";

export type ToastVariant = "default" | "success" | "error" | "warning" | "info";

interface ToastItem {
  id: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
  action?: React.ReactNode;
}

const VARIANT_STYLES: Record<ToastVariant, string> = {
  default: "bg-surface text-text border-border",
  success: "bg-success-subtle text-on-success-subtle border-success/30",
  error: "bg-danger-subtle text-on-danger-subtle border-danger/30",
  warning: "bg-warning-subtle text-on-warning-subtle border-warning/30",
  info: "bg-info-subtle text-on-info-subtle border-info/30",
};

const VARIANT_ICONS: Record<ToastVariant, string> = {
  default: "info",
  success: "check_circle",
  error: "error",
  warning: "warning",
  info: "info",
};

const TOAST_LIMIT = 5;

let count = 0;
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

interface ToastStore {
  toasts: ToastItem[];
}

const listeners: Array<(store: ToastStore) => void> = [];

let store: ToastStore = { toasts: [] };

function dispatch() {
  listeners.forEach((listener) => listener(store));
}

type ToastAction =
  | { type: "ADD_TOAST"; toast: ToastItem }
  | { type: "UPDATE_TOAST"; toast: Partial<ToastItem> & { id: string } }
  | { type: "DISMISS_TOAST"; toastId?: string }
  | { type: "REMOVE_TOAST"; toastId?: string };

function reducer(action: ToastAction) {
  switch (action.type) {
    case "ADD_TOAST":
      store = {
        ...store,
        toasts: [action.toast, ...store.toasts].slice(0, TOAST_LIMIT),
      };
      break;
    case "UPDATE_TOAST":
      store = {
        ...store,
        toasts: store.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      };
      break;
    case "DISMISS_TOAST":
      store = {
        ...store,
        toasts: store.toasts.map((t) =>
          t.id === action.toastId || action.toastId === undefined
            ? { ...t }
            : t
        ),
      };
      break;
    case "REMOVE_TOAST":
      if (action.toastId === undefined) {
        store = { ...store, toasts: [] };
      } else {
        store = {
          ...store,
          toasts: store.toasts.filter((t) => t.id !== action.toastId),
        };
      }
      break;
  }
  dispatch();
}

function toast({ ...props }: Omit<ToastItem, "id">) {
  const id = genId();

  const update = (props2: Partial<ToastItem> & { id: string }) =>
    reducer({ type: "UPDATE_TOAST", toast: { ...props2, id } });
  const dismiss = () => reducer({ type: "DISMISS_TOAST", toastId: id });

  reducer({
    type: "ADD_TOAST",
    toast: { ...props, id, duration: 5000 },
  });

  return { id, dismiss, update };
}

function useToast() {
  const [current, setCurrent] = React.useState<ToastStore>(store);

  React.useEffect(() => {
    listeners.push(setCurrent);
    return () => {
      const index = listeners.indexOf(setCurrent);
      if (index > -1) listeners.splice(index, 1);
    };
  }, []);

  return {
    ...current,
    toast,
    dismiss: (toastId?: string) =>
      reducer({ type: "DISMISS_TOAST", toastId }),
  };
}

interface ToastProviderProps {
  children: React.ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  return <>{children}</>;
}

interface ToastViewerProps {
  toasts: ToastItem[];
  dismiss: (id?: string) => void;
}

function ToastViewer({ toasts, dismiss }: ToastViewerProps) {
  return (
    <div
      className="fixed top-16 right-16 z-[100] flex flex-col gap-8 pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const variant = t.variant ?? "default";
        return (
          <div
            key={t.id}
            className={cn(
              "pointer-events-auto w-[min(360px,calc(100vw-32px))] flex items-start gap-12 rounded-card border p-16 shadow-modal",
              VARIANT_STYLES[variant]
            )}
          >
            <Icon name={VARIANT_ICONS[variant]} size={20} className="mt-2" />
            <div className="flex-1 min-w-0">
              {t.title && (
                <p className="font-title text-title-md text-inherit">{t.title}</p>
              )}
              {t.description && (
                <p className="font-body text-body-sm text-inherit opacity-90 mt-2">
                  {t.description}
                </p>
              )}
              {t.action}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={(e) => {
                e.stopPropagation();
                dismiss(t.id);
              }}
              className="inline-flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-control text-inherit hover:bg-text/10 transition-colors duration-150 ease-out"
            >
              <Icon name="close" size={18} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function useToastUI() {
  const { toasts, dismiss, toast } = useToast();

  const dismissToast = (id?: string) => {
    dismiss(id);
  };

  return {
    toasts,
    dismiss: dismissToast,
    toast,
    ToastViewer: () => <ToastViewer toasts={toasts} dismiss={dismiss} />,
  };
}
