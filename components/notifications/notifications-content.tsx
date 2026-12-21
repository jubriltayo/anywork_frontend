"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useNotifications } from "@/lib/contexts/notification-context";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AppShell } from "@/components/layout/app-shell";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { Notification } from "@/lib/types/api";

export function NotificationsContent() {
  const { isLoading: authLoading, isAuthenticated, requireAuth } = useAuth();

  useEffect(() => {
    if (!authLoading) requireAuth();
  }, [authLoading, requireAuth]);

  const {
    notifications,
    unreadCount,
    loading,
    error,
    refreshNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  const showLoading = authLoading || !isAuthenticated || loading;

  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [actionError, setActionError] = useState<string | null>(null);
  const [workingId, setWorkingId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const visible =
    filter === "unread"
      ? notifications.filter((n) => !n.is_read)
      : notifications;

  const handleMarkAll = async () => {
    setMarkingAll(true);
    setActionError(null);
    try {
      await markAllAsRead();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to mark notifications as read"
      );
    } finally {
      setMarkingAll(false);
    }
  };

  const handleMarkOne = async (n: Notification) => {
    if (n.is_read) return;
    setActionError(null);
    try {
      await markAsRead(n.notification_id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update notification"
      );
    }
  };

  const handleDelete = async (id: string) => {
    setWorkingId(id);
    setActionError(null);
    try {
      await deleteNotification(id);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to delete notification"
      );
    } finally {
      setWorkingId(null);
    }
  };

  const tabs = [
    { key: "all" as const, label: `All (${notifications.length})` },
    { key: "unread" as const, label: `Unread (${unreadCount})` },
  ];

  return (
    <AppShell>
      <div className="mx-auto flex max-w-3xl flex-col gap-24">
        <div className="flex flex-col gap-16 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
              Notifications
            </h1>
            <p className="font-body text-body-md text-text-muted">
              Updates about your applications and account.
            </p>
          </div>
          {unreadCount > 0 && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleMarkAll}
              disabled={markingAll}
              className="self-start sm:self-auto"
            >
              <Icon name="done_all" size={18} />
              {markingAll ? "Marking as read…" : "Mark all as read"}
            </Button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Notification filter"
          className="flex items-center gap-8"
        >
          {tabs.map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={cn(
                  "inline-flex min-h-[44px] items-center rounded-full border px-16 py-8 font-label text-label-lg transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  active
                    ? "border-transparent bg-primary-subtle text-on-primary-subtle"
                    : "border-border bg-surface text-text-muted hover:bg-surface-subtle hover:text-text"
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {actionError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-12 rounded-control border border-danger/30 bg-danger-subtle px-16 py-12 font-body text-body-md text-on-danger-subtle"
          >
            <span>{actionError}</span>
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="min-h-[44px] px-8 font-label text-label-lg underline underline-offset-2"
            >
              Dismiss
            </button>
          </div>
        )}

        {showLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col gap-12"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[88px] rounded-lg" />
            ))}
            <span className="sr-only">Loading notifications…</span>
          </div>
        ) : error ? (
          <ErrorState
            title="Unable to load notifications"
            description={error}
            onRetry={refreshNotifications}
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<Icon name="notifications" size={24} />}
            title={
              filter === "unread"
                ? "No unread notifications"
                : "No notifications yet"
            }
            description={
              filter === "unread"
                ? "You're caught up. New updates will appear here."
                : "Updates about your applications will appear here."
            }
            action={
              filter === "unread"
                ? { label: "View all notifications", onClick: () => setFilter("all") }
                : undefined
            }
          />
        ) : (
          <section
            aria-label="Notification feed"
            className="flex flex-col gap-12"
          >
            {visible.map((n) => (
              <article
                key={n.notification_id}
                className={cn(
                  "flex items-start gap-12 rounded-lg border p-16 shadow-sm transition-colors duration-150 ease-out",
                  !n.is_read
                    ? "border-primary/40 bg-primary-subtle/40"
                    : "border-border bg-surface"
                )}
              >
                <span
                  className={cn(
                    "flex h-40 w-40 shrink-0 items-center justify-center rounded-full",
                    !n.is_read
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-subtle text-text-muted"
                  )}
                  aria-hidden="true"
                >
                  <Icon
                    name={!n.is_read ? "notifications_active" : "notifications"}
                    size={20}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-8">
                    <p
                      className={cn(
                        "font-body text-body-md break-words",
                        !n.is_read
                          ? "font-semibold text-text"
                          : "text-text-muted"
                      )}
                    >
                      {n.message}
                    </p>
                    {!n.is_read && (
                      <span className="inline-flex items-center gap-4 rounded-full bg-primary-subtle px-8 py-2 font-label text-label-md text-on-primary-subtle shrink-0">
                        <span
                          aria-hidden="true"
                          className="h-[6px] w-[6px] rounded-full bg-primary"
                        />
                        Unread
                      </span>
                    )}
                  </div>
                  <p className="mt-8 font-mono text-mono-sm text-text-muted">
                    {formatRelativeTime(n.created_at)}
                  </p>
                </div>
                <div className="flex shrink-0 flex-col gap-4 sm:flex-row">
                  {!n.is_read && (
                    <button
                      type="button"
                      onClick={() => handleMarkOne(n)}
                      aria-label="Mark notification as read"
                      title="Mark as read"
                      className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-text-muted hover:bg-surface hover:text-primary transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <Icon name="check" size={18} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(n.notification_id)}
                    disabled={workingId === n.notification_id}
                    aria-label="Delete notification"
                    title="Delete notification"
                    className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-text-muted hover:bg-danger-subtle hover:text-on-danger-subtle transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                  >
                    <Icon name="delete" size={18} />
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}
      </div>
    </AppShell>
  );
}

export default NotificationsContent;
