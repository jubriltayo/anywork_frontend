"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useAllApplications } from "@/lib/hooks/use-applications";
import Link from "next/link";
import type { Application } from "@/lib/types/api";
import { getCachedEmployer } from "@/lib/cache";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Pagination } from "@/components/ui/pagination";
import { AppShell } from "@/components/layout/app-shell";
import { cn, formatRelativeTime } from "@/lib/utils";

type StatusVariant =
  | "warning-subtle"
  | "info-subtle"
  | "success-subtle"
  | "danger-subtle";

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: StatusVariant }
> = {
  pending: { label: "Pending", variant: "warning-subtle" },
  reviewed: { label: "Reviewed", variant: "info-subtle" },
  accepted: { label: "Accepted", variant: "success-subtle" },
  rejected: { label: "Rejected", variant: "danger-subtle" },
};

const FILTERS = ["all", "pending", "reviewed", "accepted", "rejected"] as const;
type StatusFilter = (typeof FILTERS)[number];

const PAGE_SIZE = 8;

function getJob(app: Application) {
  if (app.job_details && typeof app.job_details === "object") {
    return app.job_details;
  }
  if (app.job && typeof app.job === "object") return app.job;
  return null;
}

function CompanyLine({ app }: { app: Application }) {
  const job = getJob(app);
  const employerId = job?.employer;
  const [company, setCompany] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (employerId) {
      getCachedEmployer(employerId).then((profile) => {
        if (active && profile?.company_name) setCompany(profile.company_name);
      });
    }
    return () => {
      active = false;
    };
  }, [employerId]);

  const parts = [company, job?.location?.city].filter(Boolean);
  if (parts.length === 0) return null;
  return <>{parts.join(" · ")}</>;
}

function JobTitle({ app }: { app: Application }) {
  const job = getJob(app);
  if (job?.title) return <>{job.title}</>;
  return <>Application #{app.application_id.slice(0, 8)}</>;
}

export function ApplicationsPageContent() {
  const { user, isLoading: authLoading, requireAuth } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      requireAuth();
      return;
    }
    if (user.role !== "job_seeker") router.push("/dashboard");
  }, [authLoading, user, requireAuth, router]);

  const canLoad = !authLoading && user?.role === "job_seeker";

  const {
    applications,
    loading,
    error,
    deleteApplication,
    refresh,
  } = useAllApplications({ autoFetch: canLoad });

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = applications.filter(
    (app) => statusFilter === "all" || app.status === statusFilter
  );

  const counts: Record<StatusFilter, number> = {
    all: applications.length,
    pending: applications.filter((a) => a.status === "pending").length,
    reviewed: applications.filter((a) => a.status === "reviewed").length,
    accepted: applications.filter((a) => a.status === "accepted").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
  };

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    setDeletingId(confirmDeleteId);
    setActionError(null);
    const result = await deleteApplication(confirmDeleteId);
    if (result.success) {
      setConfirmDeleteId(null);
    } else {
      setActionError(result.error ?? "Failed to withdraw application");
      setConfirmDeleteId(null);
    }
    setDeletingId(null);
  };

  const handlePageChange = (nextPageNumber: number) => {
    if (nextPageNumber < 1 || nextPageNumber > pageCount) return;
    setPage(nextPageNumber);
  };

  const filterLabel = (key: StatusFilter) =>
    key === "all" ? "All" : STATUS_CONFIG[key].label;

  const renderStatus = (status: Application["status"]) => {
    const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  return (
    <AppShell>
      <div className="flex flex-col gap-24">
        <div className="flex flex-col gap-4">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
            My applications
          </h1>
          <p className="font-body text-body-md text-text-muted">
            Track status updates or withdraw applications you no longer want to
            pursue.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Application status"
          className="flex flex-wrap items-center gap-8"
        >
          {FILTERS.map((key) => {
            const active = statusFilter === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setStatusFilter(key);
                  setPage(1);
                }}
                className={cn(
                  "inline-flex min-h-[44px] items-center gap-4 rounded-full border px-16 py-8 font-label text-label-lg transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  active
                    ? "border-transparent bg-primary-subtle text-on-primary-subtle"
                    : "border-border bg-surface text-text-muted hover:bg-surface-subtle hover:text-text"
                )}
              >
                {filterLabel(key)}
                <span
                  className={cn(
                    "font-mono text-mono-sm tabular-nums",
                    active ? "text-on-primary-subtle" : "text-text-muted"
                  )}
                >
                  ({counts[key]})
                </span>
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

        {loading ? (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col gap-12 rounded-lg border border-border bg-surface p-24"
          >
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[56px] rounded-control" />
            ))}
            <span className="sr-only">Loading your applications…</span>
          </div>
        ) : error ? (
          <ErrorState
            title="Unable to load your applications"
            description={error}
            onRetry={refresh}
            action={{ label: "Browse open roles", href: "/jobs" }}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            title={
              statusFilter === "all"
                ? "No applications yet"
                : `No ${filterLabel(statusFilter).toLowerCase()} applications`
            }
            description={
              statusFilter === "all"
                ? "When you apply to a role, its status will show up here."
                : "Try another status filter to see the rest of your applications."
            }
            action={{ label: "Browse open roles", href: "/jobs" }}
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border bg-surface-subtle/60">
                    <th
                      scope="col"
                      className="px-24 py-12 font-label text-label-md uppercase tracking-wide text-text-muted"
                    >
                      Role &amp; company
                    </th>
                    <th
                      scope="col"
                      className="px-24 py-12 font-label text-label-md uppercase tracking-wide text-text-muted"
                    >
                      Applied
                    </th>
                    <th
                      scope="col"
                      className="px-24 py-12 font-label text-label-md uppercase tracking-wide text-text-muted"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-24 py-12 text-right font-label text-label-md uppercase tracking-wide text-text-muted"
                    >
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visible.map((app) => {
                    const jobId = getJob(app)?.job_id;
                    return (
                      <tr
                        key={app.application_id}
                        className="transition-colors duration-150 ease-out hover:bg-surface-subtle/50"
                      >
                        <td className="px-24 py-16">
                          <p className="font-title text-title-md text-text">
                            <JobTitle app={app} />
                          </p>
                          <p className="mt-2 font-body text-body-md text-text-muted">
                            <CompanyLine app={app} />
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-24 py-16 font-mono text-mono-sm text-text-muted">
                          {formatRelativeTime(app.applied_at)}
                        </td>
                        <td className="whitespace-nowrap px-24 py-16">
                          {renderStatus(app.status)}
                        </td>
                        <td className="whitespace-nowrap px-24 py-16 text-right">
                          <div className="inline-flex items-center gap-8">
                            {jobId && (
                              <Link
                                href={`/jobs/${jobId}`}
                                className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                View role
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDeleteId(app.application_id)
                              }
                              className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-danger hover:bg-danger-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out"
                            >
                              Withdraw
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="flex flex-col gap-12 md:hidden">
              {visible.map((app) => {
                const jobId = getJob(app)?.job_id;
                return (
                  <article
                    key={app.application_id}
                    className="rounded-lg border border-border bg-surface p-16 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-12">
                      <div className="min-w-0">
                        <h2 className="font-title text-title-md text-text">
                          <JobTitle app={app} />
                        </h2>
                        <p className="mt-2 font-body text-body-sm text-text-muted">
                          <CompanyLine app={app} />
                        </p>
                      </div>
                      {renderStatus(app.status)}
                    </div>
                    <div className="mt-12 flex items-center justify-between gap-12 border-t border-border pt-12">
                      <span className="font-mono text-mono-sm text-text-muted">
                        Applied {formatRelativeTime(app.applied_at)}
                      </span>
                      <div className="flex items-center gap-4">
                        {jobId && (
                          <Link
                            href={`/jobs/${jobId}`}
                            className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-primary hover:underline"
                          >
                            View role
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(app.application_id)}
                          className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-danger hover:bg-danger-subtle transition-colors duration-150 ease-out"
                        >
                          Withdraw
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <Pagination
              page={currentPage}
              pageCount={pageCount}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        onOpenChange={(open) => {
          if (!open) setConfirmDeleteId(null);
        }}
        title="Withdraw this application?"
        description="The hiring team will no longer see your application. You can apply again later if the role is still open."
        confirmLabel="Withdraw application"
        cancelLabel="Keep application"
        onConfirm={handleConfirmDelete}
        danger
        loading={Boolean(deletingId)}
      />
    </AppShell>
  );
}

export default ApplicationsPageContent;
