"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { EmployerService } from "@/lib/services/employer";
import { ApplicationService } from "@/lib/services/application";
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

type JobStatus = "active" | "closing-soon" | "expired" | "closed";
type JobFilter = "all" | "active" | "closed";

function getJobStatus(job: Job): JobStatus {
  const expired =
    Boolean(job.expires_at) && new Date(job.expires_at) < new Date();
  if (expired) return "expired";
  if (!job.is_active) return "closed";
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
  expired: { label: "Expired", variant: "subtle" },
  closed: { label: "Closed", variant: "subtle" },
};

export function EmployerJobsPageContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "employer") router.push("/dashboard");
  }, [user, router]);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [applicantCounts, setApplicantCounts] = useState<
    Record<string, number>
  >({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<JobFilter>("all");
  const [confirmCloseId, setConfirmCloseId] = useState<string | null>(null);
  const [closingId, setClosingId] = useState<string | null>(null);
  const [reopeningId, setReopeningId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!requireAuth()) return;
    setLoading(true);
    setError(null);
    try {
      const [jobsRes, applications] = await Promise.all([
        EmployerService.getJobs(),
        ApplicationService.getAllApplications().catch(() => []),
      ]);
      setJobs(jobsRes ?? []);
      const counts: Record<string, number> = {};
      for (const app of applications) {
        counts[app.job] = (counts[app.job] ?? 0) + 1;
      }
      setApplicantCounts(counts);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, [requireAuth]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleConfirmClose = async () => {
    if (!confirmCloseId) return;
    setClosingId(confirmCloseId);
    setActionError(null);
    try {
      await EmployerService.deleteJob(confirmCloseId);
      setJobs((prev) =>
        prev.map((j) =>
          j.job_id === confirmCloseId ? { ...j, is_active: false } : j
        )
      );
      setConfirmCloseId(null);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to close job posting"
      );
      setConfirmCloseId(null);
    } finally {
      setClosingId(null);
    }
  };

  const handleReopen = async (job: Job) => {
    setReopeningId(job.job_id);
    setActionError(null);
    try {
      const updated = await EmployerService.toggleJobActive(job.job_id, true);
      setJobs((prev) =>
        prev.map((j) =>
          j.job_id === job.job_id
            ? { ...j, is_active: updated.is_active }
            : j
        )
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to reopen job posting"
      );
    } finally {
      setReopeningId(null);
    }
  };

  const filtered = jobs.filter((job) => {
    if (filter === "all") return true;
    const status = getJobStatus(job);
    const isInactive = status === "closed" || status === "expired";
    if (filter === "active") return !isInactive;
    return isInactive;
  });

  const counts: Record<JobFilter, number> = {
    all: jobs.length,
    active: jobs.filter((j) => {
      const status = getJobStatus(j);
      return status !== "closed" && status !== "expired";
    }).length,
    closed: jobs.filter((j) => {
      const status = getJobStatus(j);
      return status === "closed" || status === "expired";
    }).length,
  };

  const filters: { key: JobFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "active", label: "Active" },
    { key: "closed", label: "Closed" },
  ];

  const closingJob = jobs.find((j) => j.job_id === confirmCloseId);

  return (
    <AppShell>
      <div className="flex flex-col gap-24">
        <div className="flex flex-col gap-16 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
              My job listings
            </h1>
            <p className="font-body text-body-md text-text-muted">
              Edit role details or close listings you no longer need.
            </p>
          </div>
          <Button asChild className="w-full sm:w-auto shrink-0">
            <Link href="/dashboard/jobs/new">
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
                        href: "/dashboard/jobs/new",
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
                        {["Role", "Type & location", "Applicants", "Status", "Actions"].map(
                          (heading, index) => (
                            <th
                              key={heading}
                              scope="col"
                              className={cn(
                                "whitespace-nowrap px-24 py-12 font-label text-label-md uppercase tracking-wide text-text-muted",
                                index === 4 && "text-right"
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
                                  href={`/dashboard/jobs/${job.job_id}`}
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
                              <Link
                                href="/dashboard/applications"
                                className="font-mono text-mono-md text-text tabular-nums hover:text-primary transition-colors duration-150 ease-out"
                              >
                                {applicantCounts[job.job_id] ?? 0}
                              </Link>
                            </td>
                            <td className="whitespace-nowrap px-24 py-16">
                              <Badge variant={meta.variant}>{meta.label}</Badge>
                            </td>
                            <td className="px-24 py-16 text-right">
                              <div className="inline-flex flex-wrap items-center justify-end gap-4">
                                <Link
                                  href={`/dashboard/jobs/${job.job_id}`}
                                  className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-primary hover:bg-primary-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out"
                                >
                                  Edit
                                </Link>
                                <Link
                                  href={`/jobs/${job.job_id}`}
                                  className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-text-muted hover:bg-surface-subtle hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out"
                                >
                                  View
                                </Link>
                                {status !== "closed" && status !== "expired" && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmCloseId(job.job_id)
                                    }
                                    disabled={closingId === job.job_id}
                                    aria-label={`Close job: ${job.title}`}
                                    className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-danger hover:bg-danger-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out disabled:opacity-50"
                                  >
                                    Close job
                                  </button>
                                )}
                                {status === "closed" &&
                                  !job.is_active &&
                                  job.expires_at &&
                                  new Date(job.expires_at) > new Date() && (
                                    <button
                                      type="button"
                                      onClick={() => handleReopen(job)}
                                      disabled={reopeningId === job.job_id}
                                      aria-label={`Reopen job: ${job.title}`}
                                      className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-primary hover:bg-primary-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out disabled:opacity-50"
                                    >
                                      {reopeningId === job.job_id
                                        ? "Reopening…"
                                        : "Reopen"}
                                    </button>
                                  )}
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
                                href={`/dashboard/jobs/${job.job_id}`}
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
                            <p className="mt-2 font-body text-body-sm text-text-muted">
                              {applicantCounts[job.job_id] ?? 0}{" "}
                              {(applicantCounts[job.job_id] ?? 0) === 1
                                ? "applicant"
                                : "applicants"}
                            </p>
                          </div>
                          <Badge variant={meta.variant}>{meta.label}</Badge>
                        </div>
                        <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-border pt-8">
                          <Link
                            href={`/dashboard/jobs/${job.job_id}`}
                            className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-primary hover:bg-primary-subtle transition-colors duration-150 ease-out"
                          >
                            Edit
                          </Link>
                          <Link
                            href={`/jobs/${job.job_id}`}
                            className="inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-text-muted hover:bg-surface-subtle transition-colors duration-150 ease-out"
                          >
                            View
                          </Link>
                          {status !== "closed" && status !== "expired" && (
                            <button
                              type="button"
                              onClick={() => setConfirmCloseId(job.job_id)}
                              disabled={closingId === job.job_id}
                              aria-label={`Close job: ${job.title}`}
                              className="ml-auto inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-danger hover:bg-danger-subtle transition-colors duration-150 ease-out disabled:opacity-50"
                            >
                              Close job
                            </button>
                          )}
                          {status === "closed" &&
                            !job.is_active &&
                            job.expires_at &&
                            new Date(job.expires_at) > new Date() && (
                              <button
                                type="button"
                                onClick={() => handleReopen(job)}
                                disabled={reopeningId === job.job_id}
                                aria-label={`Reopen job: ${job.title}`}
                                className="ml-auto inline-flex min-h-[44px] items-center rounded-control px-8 font-label text-label-lg text-primary hover:bg-primary-subtle transition-colors duration-150 ease-out disabled:opacity-50"
                              >
                                {reopeningId === job.job_id
                                  ? "Reopening…"
                                  : "Reopen"}
                              </button>
                            )}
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
        open={Boolean(confirmCloseId)}
        onOpenChange={(open) => {
          if (!open) setConfirmCloseId(null);
        }}
        title={
          closingJob
            ? `Close "${closingJob.title}"?`
            : "Close this job posting?"
        }
        description="This closes the listing and hides it from job seekers. Existing applications are kept so you can still review them."
        confirmLabel="Close job"
        cancelLabel="Keep listing"
        onConfirm={handleConfirmClose}
        danger
        loading={Boolean(closingId)}
      />
    </AppShell>
  );
}

export default EmployerJobsPageContent;
