"use client";

import { useEffect } from "react";
import { useNotifications } from "@/lib/contexts/notification-context";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

function relativeTime(d: string) {
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function NotificationsContent() {
  const {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications();

  useEffect(() => {
    document.title = `Notifications (${unreadCount}) - Anywork`;
  }, [unreadCount]);

  const grouped = notifications.reduce<{ today: any[]; earlier: any[] }>(
    (acc, n) => {
      const d = new Date(n.created_at);
      const today = new Date();
      if (
        d.getDate() === today.getDate() &&
        d.getMonth() === today.getMonth() &&
        d.getFullYear() === today.getFullYear()
      ) {
        acc.today.push(n);
      } else {
        acc.earlier.push(n);
      }
      return acc;
    },
    { today: [], earlier: [] }
  );

  return (
    <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between gap-4 mb-48">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="w-9 h-9 rounded-card border border-border bg-surface flex items-center justify-center text-text-muted hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
            >
              <Icon name="arrow_back" size="18px" />
            </Link>
            <div>
              <h1 className="font-display text-2xl font-bold text-text tracking-tight">
                Notifications
              </h1>
              <p className="font-body text-body-sm text-text-muted">
                {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <Button onClick={markAllAsRead} variant="outline" size="sm">
              <Icon name="check_circle" size="20px" className="mr-2" />
              Mark all read
            </Button>
          )}
        </div>

        {loading ? (
          <div className="space-y-16">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-20 animate-pulse rounded-card border border-border bg-surface/50" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState title="No notifications yet" description="You're all caught up." />
        ) : (
          <div className="space-y-8">
            {grouped.today.length > 0 && (
              <div>
                <h3 className="px-4 mb-8 font-text font-sm text-text uppercase tracking-wider">
                  Today
                </h3>
                <div className="space-y-8">
                  {grouped.today.map((n) => (
                    <NotificationItem
                      key={n.notification_id}
                      n={n}
                      markAsRead={markAsRead}
                      deleteNotification={deleteNotification}
                    />
                  ))}
                </div>
              </div>
            )}
            {grouped.earlier.length > 0 && (
              <div>
                <h3 className="px-4 mb-8 font-text font-sm text-text uppercase tracking-wider">
                  Earlier
                </h3>
                <div className="space-y-8">
                  {grouped.earlier.map((n) => (
                    <NotificationItem
                      key={n.notification_id}
                      n={n}
                      markAsRead={markAsRead}
                      deleteNotification={deleteNotification}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

function NotificationItem({
  n,
  markAsRead,
  deleteNotification,
}: {
  n: any;
  markAsRead: (id: string) => void;
  deleteNotification: (id: string) => void;
}) {
  return (
    <div
      onClick={() => !n.is_read && markAsRead(n.notification_id)}
      className={cn(
        "group flex items-start gap-4 px-4 py-3 rounded-card border transition-all duration-150 ease-out cursor-pointer",
        !n.is_read
          ? "border-primary/20 bg-primary/5"
          : "border-border bg-surface hover:bg-surface-subtle"
      )}
    >
      <div className="mt-1 shrink-0">
        {!n.is_read ? (
          <div className="w-2 h-2 rounded-full bg-primary" />
        ) : (
          <div className="w-2 h-2 rounded-full bg-muted" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className={cn("font-body text-body-sm leading-relaxed", !n.is_read ? "text-text" : "text-text-muted")}>
          {n.message}
        </p>
        <p className="font-body text-body-xs text-text-muted mt-1">
          {relativeTime(n.created_at)}
        </p>
      </div>
      <button
        onClick={(e) => {
          e.stopPropagation();
          deleteNotification(n.notification_id);
        }}
        className={cn(
          "opacity-0 group-hover:opacity-100 w-8 h-8 rounded-lg border flex items-center justify-center text-text-muted hover:text-destructive hover:border-destructive/30 transition-all duration-150 ease-out shrink-0"
        )}
      >
        <Icon name="delete" size="14px" />
      </button>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export default NotificationsContent;
