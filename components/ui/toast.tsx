"use client";

import * as React from "react";
import { X, CheckCircle, AlertCircle, HelpCircle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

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
  default: "bg-surface text-text border border-border",
  success: "bg-success/10 text-success border border-success/20",
  error: "bg-danger/10 text-danger border border-danger/20",
  warning: "bg-warning/10 text-warning border border-warning/20",
  info: "bg-info/10 text-info border border-info/20",
};

const VARIANT_ICONS: Record<ToastVariant, React.ElementType> = {
  default: Info,
  success: CheckCircle,
  error: AlertCircle,
  warning: HelpCircle,
  info: Info,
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
    <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "pointer-events-auto w-full max-w-sm flex flex-col gap-2",
            VARIANT_STYLES[t.variant ?? "default"]
          )}
        >
          <div className="flex items-start gap-3 p-4 rounded-card shadow-modal border">
            <div
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full",
                {
                  success: "bg-success/10 text-success",
                  error: "bg-danger/10 text-danger",
                  warning: "bg-warning/10 text-warning",
                  info: "bg-info/10 text-info",
                  default: "bg-surface text-text",
                }[t.variant ?? "default"]
              )}
              style={{ width: 8, height: 8 }}
            />
            <div className="flex-1 min-w-0">
              {t.title && (
                <h3 className="text-text font-semibold text-sm leading-tight">
                  {t.title}
                </h3>
              )}
              {t.description && (
                <p className="text-text-muted text-sm mt-0.5 leading-relaxed">
                  {t.description}
                </p>
              )}
            </div>
            <div className="ml-auto shrink-0">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  dismiss(t.id);
                }}
                className="rounded-md p-1 text-text-muted hover:text-text hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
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
