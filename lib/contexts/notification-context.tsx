"use client";

import React, { createContext, useContext, useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { NotificationService } from "@/lib/services/notification";
import type { Notification } from "@/lib/types/api";

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  refreshNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const pathname = usePathname();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const refreshNotifications = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (!isAuthenticated) {
      setNotifications([]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const all = await NotificationService.getAllNotifications();

      if (!Array.isArray(all)) {
        throw new Error("Notifications response was not a list.");
      }

      const sorted = [...all].sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      );

      if (requestId === requestIdRef.current) {
        setNotifications(sorted);
      }
    } catch (e) {
      if (requestId === requestIdRef.current) {
        setError(
          e instanceof Error ? e.message : "Failed to load notifications"
        );
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshNotifications();
  }, [pathname, refreshNotifications]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshNotifications();
      }
    };
    const refreshOnFocus = () => {
      void refreshNotifications();
    };

    document.addEventListener("visibilitychange", refreshWhenVisible);
    window.addEventListener("focus", refreshOnFocus);

    return () => {
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      window.removeEventListener("focus", refreshOnFocus);
    };
  }, [isAuthenticated, refreshNotifications]);

  const markAsRead = useCallback(async (id: string) => {
    const target = notifications.find((n) => n.notification_id === id);
    if (!target || target.is_read) return;

    setNotifications((prev) =>
      prev.map((n) =>
        n.notification_id === id ? { ...n, is_read: true } : n
      )
    );

    try {
      await NotificationService.markAsRead(id);
    } catch (error) {
      setNotifications((prev) =>
        prev.map((n) =>
          n.notification_id === id ? { ...n, is_read: false } : n
        )
      );
      throw error;
    }
  }, [notifications]);

  const markAllAsRead = useCallback(async () => {
    const unreadIds = new Set(
      notifications
        .filter((n) => !n.is_read)
        .map((n) => n.notification_id)
    );
    if (unreadIds.size === 0) return;

    setNotifications((prev) =>
      prev.map((n) =>
        unreadIds.has(n.notification_id) ? { ...n, is_read: true } : n
      )
    );

    try {
      await NotificationService.markAllAsRead();
    } catch (error) {
      setNotifications((prev) =>
        prev.map((n) =>
          unreadIds.has(n.notification_id) ? { ...n, is_read: false } : n
        )
      );
      throw error;
    }
  }, [notifications]);

  const deleteNotification = useCallback(async (id: string) => {
    await NotificationService.deleteNotification(id);
    setNotifications(prev => prev.filter(n => n.notification_id !== id));
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        error,
        refreshNotifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within provider");
  return ctx;
}