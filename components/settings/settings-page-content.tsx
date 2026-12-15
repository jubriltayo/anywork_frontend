"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { useTheme } from "@/lib/theme-provider";
import { apiClient } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { theme, resolved, setTheme, toggleTheme } = useTheme();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmValue, setConfirmValue] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [error, setError] = useState("");

  const handleDeleteAccount = async () => {
    if (confirmValue !== "DELETE") {
      setError('Type "DELETE" to confirm account deletion.');
      return;
    }
    setDeletingAccount(true);
    try {
      await apiClient.delete("/users/delete-account/");
      logout();
      router.push("/");
    } catch (err) {
      setDeletingAccount(false);
      setError(err instanceof Error ? err.message : "Failed to delete account");
    }
  };

  return (
    <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
      <div className="max-w-2xl mx-auto">
        <div className="mb-48">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 font-body text-body-sm text-text-muted hover:text-primary transition-colors duration-150 ease-out"
          >
            <Icon name="arrow_back" size="18px" /> Back to dashboard
          </Link>
          <h1 className="font-display text-2xl font-bold text-text tracking-tight mt-4">
            Settings
          </h1>
        </div>

        <ConfirmDialog
          open={confirmDelete}
          onOpenChange={setConfirmDelete}
          title="Delete your account?"
          description={
            "This permanently removes your profile, applications, and resumes. This action cannot be undone."
          }
          confirmLabel="Delete account"
          cancelLabel="Cancel"
          onConfirm={handleDeleteAccount}
          danger
        />

        <section className="rounded-card border border-border bg-surface shadow-soft p-32 mb-32">
          <h2 className="font-display font-bold text-lg text-text mb-24">
            Account
          </h2>
          <div className="space-y-32">
            <div>
              <label className="font-text font-sm text-text block mb-2">
                Email address
              </label>
              <Input
                type="email"
                value={user?.email ?? ""}
                readOnly
                className="w-full bg-muted/50"
              />
              <p className="font-body text-body-xs text-text-muted mt-1">
                Email cannot be changed from here.
              </p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="default" className="text-[11px] uppercase tracking-wider">
                {user?.role ? user.role.replace("_", " ") : "User"}
              </Badge>
              <span className="font-body text-body-sm text-text-muted">
                Member since{" "}
                <time>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}</time>
              </span>
            </div>
          </div>
        </section>

        <section className="rounded-card border border-border bg-surface shadow-soft p-32 mb-32">
          <div className="flex items-center justify-between mb-24">
            <h2 className="font-display font-bold text-lg text-text">
              Appearance
            </h2>
            <Badge variant="default" className="text-[11px] uppercase tracking-wider">
              System: {resolved}
            </Badge>
          </div>
          <div className="space-y-16">
            {[
              { value: "light", label: "Light", icon: "light_mode" },
              { value: "dark", label: "Dark", icon: "dark_mode" },
              { value: "system", label: "System", icon: "settings" },
            ].map(({ value, label, icon }) => (
              <button
                key={value}
                onClick={() => setTheme(value as "light" | "dark" | "system")}
                className={cn(
                  "flex w-full items-center justify-between gap-4 px-4 py-3 rounded-lg border transition-colors duration-150 ease-out",
                  theme === value
                    ? "bg-primary/5 border-primary text-primary"
                    : "border-border text-text-muted hover:bg-surface-subtle hover:text-text"
                )}
              >
                <div className="flex items-center gap-4">
                  <Icon name={icon} size="20px" />
                  <span className="font-medium">{label}</span>
                </div>
                {theme === value && (
                  <span className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-[10px]">
                    ✓
                  </span>
                )}
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-card border border-border bg-surface shadow-soft p-32">
          <div className="flex items-center justify-between mb-24">
            <h2 className="font-display font-bold text-lg text-text">
              Danger zone
            </h2>
            <Badge variant="destructive" className="text-[11px] uppercase tracking-wider">
              Irreversible
            </Badge>
          </div>
          <p className="font-body text-body-sm text-text-muted mb-24">
            Once deleted, your account and all associated data cannot be recovered.
          </p>
          <div className="space-y-16">
            <button
              onClick={() => {
                setConfirmDelete(true);
                setConfirmValue("");
              }}
              className="w-full flex items-center gap-4 px-4 py-3 rounded-lg border border-destructive/50 bg-destructive/5 text-destructive font-semibold hover:bg-destructive/10 transition-colors duration-150 ease-out"
            >
              <Icon name="delete" size="20px" />
              Delete account
            </button>
            {error && (
              <div className="rounded-lg border border-danger/20 bg-danger/10 p-3 text-danger text-sm">
                {error}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
