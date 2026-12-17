"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { EmployerService } from "@/lib/services/employer";
import type { Job } from "@/lib/types/api";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatJobType } from "@/lib/utils/job";
import { cn, formatDate } from "@/lib/utils";

type JobStatus = "active" | "closing-soon" | "closed";
type JobFilter = "all" | "active" | "closed";

function getJobStatus(job: Job): JobStatus {
  const expired =
    Boolean(job.expires_at) && new Date(job.expires_at) < new Date();
  if (!job.is_active || expired) return "closed";
  if (
    job.expires_at &&
    new Date(job.expires_at) <
      new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  ) {
    return "closing-soon";
  }
  return "active";
}

const STATUS_META: Record<
  JobStatus,
  {
    label: string;
    variant: "success-subtle" | "warning-subtle" | "subtle";
  }
> = {
  active: { label: "Active", variant: "success-subtle" },
  "closing-soon": { label: "Closing soon", variant: "warning-subtle" },
  closed: { label: "Closed", variant: "subtle" },
};

export function EmployerJobsPageContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "employer") router.push("/dashboard");
  }, [user, router]);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<JobFilter>("all");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!requireAuth()) return;
    setLoading(true);
    setError(null);
    try {
      const jobsRes = await EmployerService.getJobs();
      setJobs(jobsRes ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, [requireAuth]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    setDeletingId(confirmDeleteId);
    setActionError(null);
    try {
      await EmployerService.deleteJob(confirmDeleteId);
      setJobs((prev) => prev.filter((j) => j.job_id !== confirmDeleteId));
      setConfirmDeleteId(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to delete job posting"
      );
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = jobs.filter((job) => {
    if (filter === "all") return true;
    const status = getJobStatus(job);
    if (filter === "active") return status !== "closed";
    return status === "closed";
  });

  const counts: Record<JobFilter, number> = {
    all: jobs.length,
    active: jobs.filter((j) => getJobStatus(j) !== "closed").length,
    closed: jobs.filter((j) => getJobStatus(j) === "closed").length,
  };

  const filters: { key: JobFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "closed", label: "Closed" },
  ];

  const deletingJob = jobs.find((j) => j.job_id === confirmDeleteId);

  return (
    <AppShell>
      <div className="flex flex-col gap-24">
        <div className="flex flex-col gap-16 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
              My job listings
            </h1>
            <p className="font-body text-body-md text-text-muted">
              Edit role details or remove listings you no longer need.
            </p>
          </div>
          <Button asChild className="w-full sm:w-auto shrink-0">
            <Link href="/dashboard/employer/jobs/new">
              <Icon name="add" size={18} />
              Post a job
            </Link>
          </Button>
        </div>

        {loading ? (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col gap-16"
          >
            <div className="flex gap-8">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-[44px] w-[96px] rounded-full" />
              ))}
            </div>
            <div className="flex flex-col gap-12 rounded-lg border border-border bg-surface p-24">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-[56px] rounded-control" />
              ))}
            </div>
            <span className="sr-only">Loading your job listings…</span>
          </div>
        ) : error ? (
          <ErrorState
            title="Unable to load your jobs"
            description={error}
            onRetry={loadData}
          />
        ) : (
          <>
            <div
              role="tablist"
              aria-label="Job status filter"
              className="flex flex-wrap items-center gap-8"
            >
              {filters.map(({ key, label }) => {
                const active = filter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(key)}
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-4 rounded-full border px-16 py-8 font-label text-label-lg transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                      active
                        ? "border-transparent bg-primary-subtle text-on-primary-subtle"
                        : "border-border bg-surface text-text-muted hover:bg-surface-subtle hover:text-text"
                    )}
                  >
                    {label}
                    <span className="font-mono text-mono-sm tabular-nums">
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

            {filtered.length === 0 ? (
              <EmptyState
                title={
                  jobs.length === 0
                    ? "No job listings yet"
                    : `No ${filter} listings`
                }
                description={
                  jobs.length === 0
                    ? "Post your first role to start receiving applications."
                    : "Try another filter to see the rest of your listings."
                }
                action={
                  jobs.length === 0
                    ? {
                        label: "Post a job",
                        href: "/dashboard/employer/jobs/new",
                      }
                    : filter !== "all"
                      ? { label: "View all listings", onClick: () => setFilter("all") }
                      : undefined
                }
              />
            ) : (
              <>
                {/* Desktop table */}
                <section
                  aria-label="Posted jobs"
                  className="hidden lg:block overflow-hidden rounded-lg border border-border bg-surface shadow-sm"
                >
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-border bg-surface-subtle/60">
                        {["Role", "Type & location", "Status", "Actions"].map(
                          (heading, index) => (
                            <th
                              key={heading}
                              scope="col"
                              className={cn(
                                "whitespace-nowrap px-24 py-12 font-label text-label-md uppercase tracking-wide text-text-muted",
                                index === 3 && "text-right"
                              )}
                            >
                              {heading}
                            </th>
                          )
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filtered.map((job) => {
                        const status = getJobStatus(job);
                        const meta = STATUS_META[status];
                        return (
                          <tr
                            key={job.job_id}
                            className="transition-colors duration-150 ease-out hover:bg-surface-subtle/50"
                          >
                            <td className="px-24 py-16">
                              <p className="font-title text-title-md text-text">
                                <Link
                                  href={`/dashboard/employer/jobs/${job.job_id}`}
                                  className="hover:text-primary transition-colors duration-150 ease-out"
                                >
                                  {job.title}
                                </Link>
                              </p>
                              <p className="mt-2 font-body text-body-sm text-text-muted">
                                {job.expires_at
                                  ? `Closes ${formatDate(job.expires_at)}`
                                  : "No closing date"}
                              </p>
                            </td>
                            <td className="px-24 py-16">
                              <p className="font-body text-body-md text-text">
                                {formatJobType(job.job_type)}
                              </p>
                              <p className="font-body text-body-sm text-text-muted">
                                {[job.location?.city, job.location?.state]
                                  .filter(Boolean)
                                  .join(", ") || "Location not listed"}
                              </p>
                            </td>
                            <td className="whitespace-nowrap px-24 py-16">
                              <Badge variant={meta.variant}>{meta.label}</Badge>
                            </td>
                            <td className="px-24 py-16 text-right">
                              <div className="inline-flex flex-wrap items-center justify-end gap-4">
                                <Link
                                  href={`/dashboard/employer/jobs/${job.job_id}`}
                                  className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-primary hover:bg-primary-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out"
                                >
                                  Edit
                                </Link>
                                {status !== "closed" && (
                                  <Link
                                    href={`/jobs/${job.job_id}`}
                                    className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-text-muted hover:bg-surface-subtle hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out"
                                  >
                                    View public listing
                                  </Link>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(job.job_id)}
                                  disabled={deletingId === job.job_id}
                                  aria-label={`Delete ${job.title}`}
                                  className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-danger hover:bg-danger-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out disabled:opacity-50"
                                >
                                  Delete
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </section>

                {/* Mobile cards */}
                <div className="flex flex-col gap-12 lg:hidden">
                  {filtered.map((job) => {
                    const status = getJobStatus(job);
                    const meta = STATUS_META[status];
                    return (
                      <article
                        key={job.job_id}
                        className="rounded-lg border border-border bg-surface p-16 shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-12">
                          <div className="min-w-0">
                            <h2 className="font-title text-title-md text-text">
                              <Link
                                href={`/dashboard/employer/jobs/${job.job_id}`}
                                className="hover:text-primary transition-colors duration-150 ease-out"
                              >
                                {job.title}
                              </Link>
                            </h2>
                            <p className="mt-2 font-body text-body-sm text-text-muted">
                              {formatJobType(job.job_type)} ·{" "}
                              {[job.location?.city, job.location?.state]
                                .filter(Boolean)
                                .join(", ") || "Location not listed"}
                            </p>
                            <p className="mt-2 font-body text-body-sm text-text-muted">
                              {job.expires_at
                                ? `Closes ${formatDate(job.expires_at)}`
                                : "No closing date"}
                            </p>
                          </div>
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                        </div>
                        <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-border pt-8">
                          <Link
                            href={`/dashboard/employer/jobs/${job.job_id}`}
                            className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-primary hover:bg-primary-subtle transition-colors duration-150 ease-out"
                          >
                            Edit
                          </Link>
                          {status !== "closed" && (
                            <Link
                              href={`/jobs/${job.job_id}`}
                              className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-text-muted hover:bg-surface-subtle transition-colors duration-150 ease-out"
                            >
                              View public listing
                            </Link>
                          )}
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(job.job_id)}
                            disabled={deletingId === job.job_id}
                            className="ml-auto inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-danger hover:bg-danger-subtle transition-colors duration-150 ease-out disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        onOpenChange={(open) => {
          if (!open) setConfirmDeleteId(null);
        }}
        title={
          deletingJob
            ? `Delete "${deletingJob.title}"?`
            : "Delete this job posting?"
        }
        description="This removes the listing and its applications for candidates. This cannot be undone."
        confirmLabel="Delete job"
        cancelLabel="Keep listing"
        onConfirm={handleConfirmDelete}
        danger
        loading={Boolean(deletingId)}
      />
    </AppShell>
  );
}

export default EmployerJobsPageContent;
