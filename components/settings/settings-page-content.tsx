"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useTheme } from "@/lib/theme-provider";
import { apiClient } from "@/lib/api/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Modal, ModalHeader, ModalFooter } from "@/components/ui/modal";
import { Icon } from "@/components/ui/icon";
import { Skeleton } from "@/components/ui/skeleton";
import { AppShell } from "@/components/layout/app-shell";
import { cn, formatDate } from "@/lib/utils";

const THEME_OPTIONS = [
  { value: "light", label: "Light", icon: "light_mode" },
  { value: "dark", label: "Dark", icon: "dark_mode" },
  { value: "system", label: "System", icon: "settings" },
] as const;

export default function SettingsPage() {
  const {
    user,
    logout,
    isLoading: authLoading,
    isAuthenticated,
    requireAuth,
  } = useAuth();
  const { theme, resolved, setTheme } = useTheme();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmValue, setConfirmValue] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading) requireAuth();
  }, [authLoading, requireAuth]);

  const roleLabel =
    user?.role === "employer"
      ? "Employer"
      : user?.role === "job_seeker"
        ? "Job seeker"
        : user?.role
          ? user.role.replace("_", " ")
          : "Account";

  const openDeleteDialog = () => {
    setConfirmValue("");
    setError("");
    setConfirmDelete(true);
  };

  const handleDeleteAccount = async () => {
    if (confirmValue !== "DELETE") {
      setError('Type "DELETE" to confirm account deletion.');
      return;
    }
    setDeletingAccount(true);
    setError("");
    try {
      await apiClient.delete("/users/delete-account/");
      await logout();
    } catch (err) {
      setDeletingAccount(false);
      setError(
        err instanceof Error
          ? err.message
          : "We couldn't delete your account. Try again."
      );
    }
  };

  if (authLoading || !isAuthenticated || !user) {
    return (
      <AppShell>
        <div
          role="status"
          aria-live="polite"
          className="mx-auto flex max-w-3xl flex-col gap-24"
        >
          <div className="flex flex-col gap-8">
            <Skeleton className="h-[38px] w-[280px] max-w-full" />
            <Skeleton className="h-[22px] w-[420px] max-w-full" />
          </div>
          <Skeleton className="h-[240px] rounded-lg" />
          <Skeleton className="h-[200px] rounded-lg" />
          <span className="sr-only">Loading account settings…</span>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto flex max-w-3xl flex-col gap-24">
        <div className="flex flex-col gap-4">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
            Account settings
          </h1>
          <p className="font-body text-body-md text-text-muted">
            Review the account you signed in with, choose how Anywork looks,
            and manage your account.
          </p>
        </div>

        <section
          aria-labelledby="account-heading"
          className="rounded-lg border border-border bg-surface p-24 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-8 mb-24">
            <h2
              id="account-heading"
              className="font-title text-title-lg text-text"
            >
              Account
            </h2>
            <Badge variant="primary-subtle" className="capitalize">
              {roleLabel}
            </Badge>
          </div>

          <div className="flex flex-col gap-20">
            <div>
              <label
                htmlFor="account-email"
                className="mb-8 block font-label text-label-lg text-text"
              >
                Email address
              </label>
              <Input
                id="account-email"
                type="email"
                value={user?.email ?? ""}
                readOnly
                aria-describedby="account-email-help"
                className="bg-surface-subtle text-text-muted"
              />
              <p
                id="account-email-help"
                className="mt-8 font-body text-body-sm text-text-muted"
              >
                This is the email you sign in with. It can&apos;t be changed
                here.
              </p>
            </div>
            {user?.created_at && (
              <p className="font-body text-body-sm text-text-muted">
                Member since{" "}
                <time dateTime={user.created_at} className="font-mono text-mono-sm text-text">
                  {formatDate(user.created_at)}
                </time>
              </p>
            )}
          </div>
        </section>

        <section
          aria-labelledby="appearance-heading"
          className="rounded-lg border border-border bg-surface p-24 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-8 mb-8">
            <h2
              id="appearance-heading"
              className="font-title text-title-lg text-text"
            >
              Appearance
            </h2>
            <span className="font-mono text-mono-sm text-text-muted">
              Showing {resolved}
            </span>
          </div>
          <p className="mb-24 font-body text-body-md text-text-muted">
            Pick a theme, or match your device setting.
          </p>

          <div
            role="radiogroup"
            aria-labelledby="appearance-heading"
            className="grid grid-cols-1 gap-12 sm:grid-cols-3"
          >
            {THEME_OPTIONS.map(({ value, label, icon }) => {
              const selected = theme === value;
              return (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setTheme(value)}
                  className={cn(
                    "flex min-h-[64px] items-center gap-12 rounded-control border px-16 py-12 text-left transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    selected
                      ? "border-primary bg-primary-subtle text-on-primary-subtle"
                      : "border-border bg-surface text-text hover:bg-surface-subtle"
                  )}
                >
                  <Icon name={icon} size={20} />
                  <span className="flex-1 font-label text-label-lg">
                    {label}
                  </span>
                  {selected && (
                    <Icon name="check_circle" size={18} />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="danger-heading"
          className="rounded-lg border border-danger/30 bg-surface p-24 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-8 mb-8">
            <h2
              id="danger-heading"
              className="font-title text-title-lg text-text"
            >
              Delete account
            </h2>
            <Badge variant="danger-subtle">Cannot be undone</Badge>
          </div>
          <p className="mb-24 font-body text-body-md text-text-muted">
            Permanently remove your profile, uploaded resumes, and application
            history.
          </p>
          <Button type="button" variant="danger" onClick={openDeleteDialog}>
            <Icon name="delete" size={18} />
            Delete account
          </Button>
        </section>
      </div>

      <Modal
        open={confirmDelete}
        onOpenChange={(open) => {
          if (!deletingAccount) setConfirmDelete(open);
        }}
        labelledBy="delete-account-title"
      >
        <ModalHeader
          id="delete-account-title"
          title="Delete your account?"
          description="This permanently removes your profile, applications, and resumes. This action cannot be undone."
        />
        <div className="flex flex-col gap-12 px-24 py-20">
          <label
            htmlFor="delete-account-confirm"
            className="font-label text-label-lg text-text"
          >
            Type DELETE to confirm
          </label>
          <Input
            id="delete-account-confirm"
            type="text"
            value={confirmValue}
            onChange={(e) => setConfirmValue(e.target.value)}
            placeholder="DELETE"
            autoComplete="off"
            disabled={deletingAccount}
          />
          {error && (
            <div
              role="alert"
              className="rounded-control border border-danger/30 bg-danger-subtle px-16 py-12 font-body text-body-md text-on-danger-subtle"
            >
              {error}
            </div>
          )}
        </div>
        <ModalFooter>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setConfirmDelete(false)}
            disabled={deletingAccount}
          >
            Keep account
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleDeleteAccount}
            disabled={deletingAccount || confirmValue !== "DELETE"}
          >
            {deletingAccount ? "Deleting account…" : "Delete account"}
          </Button>
        </ModalFooter>
      </Modal>
    </AppShell>
  );
}
