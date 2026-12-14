"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useApplications } from "@/lib/hooks/use-applications";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import type { Application } from "@/lib/types/api";
import { formatRelativeTime } from "@/lib/utils";

const STATUS_CONFIG: Record<string, { label: string; variant: string }> = {
  pending: { label: "Pending", variant: "outline" },
  reviewed: { label: "Reviewed", variant: "outline" },
  accepted: { label: "Accepted", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
};

export function ApplicationsPageContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "job_seeker") router.push("/dashboard");
  }, [user, router]);

  const {
    applications,
    loading,
    error,
    totalCount,
    hasNext,
    hasPrevious,
    currentPage,
    nextPage,
    previousPage,
    deleteApplication,
  } = useApplications(1);

  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    requireAuth();
  }, [requireAuth]);

  const filtered = applications.filter(
    (app) => statusFilter === "all" || app.status === statusFilter
  );

  const counts = {
    total: applications.length,
    pending: applications.filter((a) => a.status === "pending").length,
    reviewed: applications.filter((a) => a.status === "reviewed").length,
    accepted: applications.filter((a) => a.status === "accepted").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await deleteApplication(id);
      setConfirmDeleteId(null);
      setDeletingId(null);
    } catch {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <main className="bg-background min-h-screen pt-24 pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-8">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-24 animate-pulse rounded-card border border-border bg-surface/50" />
            ))}
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="bg-background min-h-screen pt-24 pb-20 px-6">
      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        onOpenChange={(open) => {
          if (!open) setConfirmDeleteId(null);
        }}
        title="Withdraw application?"
        description="This application will be removed and cannot be undone."
        confirmLabel="Withdraw"
        cancelLabel="Cancel"
        onConfirm={() => handleDelete(confirmDeleteId!)}
        danger
      />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-10">
          <Link
            href="/dashboard"
            className="w-9 h-9 rounded-card border border-border bg-surface flex items-center justify-center text-text-muted hover:text-primary hover:border-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-text tracking-tight">
              My applications
            </h1>
            <p className="text-text-muted text-sm">
              {totalCount} {totalCount === 1 ? "application" : "applications"}
            </p>
          </div>
        </div>

        {/* Status filter tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {["all", "pending", "reviewed", "accepted", "rejected"].map((key) => {
            const isActive = statusFilter === key;
            const label =
              key === "all" ? "All" : STATUS_CONFIG[key]?.label || key;
            return (
              <button
                key={key}
                onClick={() => setStatusFilter(key)}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-colors border",
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-text-muted hover:bg-muted hover:text-text"
                )}
              >
                {label} <span className="text-text-muted">{counts[key as keyof typeof counts]}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-destructive text-sm mb-8">
            {error}
          </div>
        )}

        {/* Mobile cards view */}
        <div className="lg:hidden space-y-4">
          {filtered.length === 0 ? (
            <EmptyState
              title="No applications"
              description={
                statusFilter === "all"
                  ? "You haven't applied to any jobs yet."
                  : "No applications match this filter."
              }
              action={{ label: "Browse Jobs", href: "/jobs" }}
            />
          ) : (
            <div className="space-y-3">
              {filtered.map((app) => {
                const config = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.pending;
                const jobTitle =
                  (app as any).job_details?.title ??
                  `Application #${app.application_id.slice(0, 8)}`;
                return (
                  <div
                    key={app.application_id}
                    className="rounded-card border border-border bg-surface shadow-soft p-5"
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4 text-text-muted" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-text font-semibold text-sm truncate">
                            {jobTitle}
                          </p>
                          <p className="text-text-muted text-xs mt-0.5">
                            {formatRelativeTime(app.applied_at)}
                          </p>
                        </div>
                      </div>
                      <Badge variant={config.variant as any} className="text-xs shrink-0">
                        {config.label}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-border/50">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setConfirmDeleteId(app.application_id)}
                        disabled={deletingId === app.application_id}
                      >
                        {deletingId === app.application_id ? "Withdrawing…" : "Withdraw"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Desktop table view */}
        <div className="hidden lg:block">
          <DataTable
            columns={[
              { key: "jobTitle", label: "Job" },
              { key: "applied", label: "Applied" },
              { key: "status", label: "Status" },
            ]}
            data={filtered.map((app) => ({
              jobTitle:
                (app as any).job_details?.title ??
                `Application #${app.application_id.slice(0, 8)}`,
              applied: formatRelativeTime(app.applied_at),
              status: STATUS_CONFIG[app.status]?.label || app.status,
            }))}
            emptyMessage="No applications found"
          />
          <div className="mt-8 flex items-center justify-between gap-4">
            <div className="text-text-muted text-sm">
              Showing {filtered.length} of {totalCount} applications
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={previousPage}
                disabled={!hasPrevious}
                className="px-4 py-2 rounded-card border border-border text-sm font-medium disabled:opacity-50 disabled:pointer-events-none transition-colors"
              >
                Previous
              </button>
              <span className="text-text-muted text-sm px-3">
                Page {currentPage}
              </span>
              <button
                onClick={nextPage}
                disabled={!hasNext}
                className="px-4 py-2 rounded-card border border-border text-sm font-medium disabled:opacity-50 disabled:pointer-events-none transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default ApplicationsPageContent;
