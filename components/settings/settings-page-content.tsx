"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { useTheme } from "@/lib/theme-provider";
import { AuthService } from "@/lib/services/auth";
import { apiClient } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Sun, Moon, Mail, User as UserIcon, ShieldAlert, Trash2, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { theme, resolved, setTheme, toggleTheme } = useTheme();
  const [deleting, setDeleting] = useState(false);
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
      // Delete account on the backend while the access token is still valid
      await apiClient.delete("/users/delete-account/");
      logout();
      router.push("/");
    } catch (err) {
      setDeletingAccount(false);
      setError(err instanceof Error ? err.message : "Failed to delete account");
    }
  };

  return (
    <main className="bg-background min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-10">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-text-muted hover:text-primary transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back to dashboard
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

        {/* Account */}
        <section className="rounded-card border border-border bg-surface shadow-soft p-8 mb-8">
          <h2 className="font-display font-bold text-lg text-text mb-6">
            Account
          </h2>
          <div className="space-y-5">
            <div>
              <label className="block text-text font-semibold text-sm mb-2">
                Email address
              </label>
              <Input
                type="email"
                value={user?.email ?? ""}
                readOnly
                className="w-full bg-muted/40"
              />
              <p className="text-text-muted-soft text-xs mt-1">
                Email cannot be changed from here.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="default" className="text-[11px]">
                {user?.role ? user.role.replace("_", " ") : "User"}
              </Badge>
              <span className="text-text-muted text-sm">
                Member since{" "}
                <time>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}</time>
              </span>
            </div>
          </div>
        </section>

        {/* Theme */}
        <section className="rounded-card border border-border bg-surface shadow-soft p-8 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-lg text-text">Appearance</h2>
            <Badge variant="default" className="text-[11px] uppercase tracking-wider">
              System: {resolved}
            </Badge>
          </div>
          <div className="space-y-4">
            {[
              { value: "light", label: "Light", icon: <Sun className="w-4 h-4" /> },
              { value: "dark", label: "Dark", icon: <Moon className="w-4 h-4" /> },
              { value: "system", label: "System", icon: <ShieldAlert className="w-4 h-4" /> },
            ].map(({ value, label, icon }) => (
              <button
                key={value}
                onClick={() => setTheme(value as "light" | "dark" | "system")}
                className={cn(
                  "flex w-full items-center justify-between gap-3 px-4 py-3 rounded-lg border transition-colors",
                  theme === value
                    ? "bg-primary/5 border-primary text-primary"
                    : "border-border text-text-muted hover:bg-muted hover:text-text"
                )}
              >
                <div className="flex items-center gap-3">
                  {icon}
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

        {/* Danger zone */}
        <section className="rounded-card border border-border bg-surface shadow-soft p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display font-bold text-lg text-text">Danger zone</h2>
            <Badge variant="destructive" className="text-[11px] uppercase tracking-wider">
              Irreversible
            </Badge>
          </div>
          <p className="text-text-muted text-sm mb-6">
            Once deleted, your account and all associated data cannot be recovered.
          </p>
          <div className="space-y-3">
            <button
              onClick={() => {
                setConfirmDelete(true);
                setConfirmValue("");
              }}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg border border-destructive/50 bg-destructive/5 text-destructive font-semibold hover:bg-destructive/10 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete account
            </button>
            {error && (
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-destructive text-sm">
                {error}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
