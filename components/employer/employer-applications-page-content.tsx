"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { EmployerService } from "@/lib/services/employer";
import type { Application, Job } from "@/lib/types/api";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatJobType } from "@/lib/utils/job";
import { cn, formatDate, formatRelativeTime } from "@/lib/utils";

type StatusVariant =
  | "warning-subtle"
  | "info-subtle"
  | "success-subtle"
  | "danger-subtle";

const STATUS_CONFIG: Record<
  Application["status"],
  { label: string; variant: StatusVariant }
> = {
  pending: { label: "Pending", variant: "warning-subtle" },
  reviewed: { label: "Reviewed", variant: "info-subtle" },
  accepted: { label: "Accepted", variant: "success-subtle" },
  rejected: { label: "Rejected", variant: "danger-subtle" },
};

const STATUS_FILTERS = [
  "all",
  "pending",
  "reviewed",
  "accepted",
  "rejected",
] as const;
type StatusFilter = (typeof STATUS_FILTERS)[number];

function isJobClosed(job: Job): boolean {
  return (
    !job.is_active ||
    (Boolean(job.expires_at) && new Date(job.expires_at) < new Date())
  );
}

export function EmployerApplicationsPageContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "employer") router.push("/dashboard");
  }, [user, router]);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [appsLoading, setAppsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [expandedApp, setExpandedApp] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [appsError, setAppsError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadApplications = useCallback(async (jobId: string) => {
    setAppsLoading(true);
    setAppsError(null);
    try {
      const res = await EmployerService.getApplicationsForJob(jobId);
      setApplications(res.results ?? []);
    } catch (err) {
      setAppsError(
        err instanceof Error ? err.message : "Failed to load applications"
      );
    } finally {
      setAppsLoading(false);
    }
  }, []);

  const loadJobs = useCallback(async () => {
    if (!requireAuth()) return;
    setLoading(true);
    setLoadError(null);
    try {
      const jobsData = await EmployerService.getJobs();
      setJobs(jobsData ?? []);
      if (jobsData.length > 0) {
        setSelectedJob(jobsData[0].job_id);
        await loadApplications(jobsData[0].job_id);
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, [requireAuth, loadApplications]);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleJobSelect = (jobId: string) => {
    if (jobId === selectedJob) return;
    setSelectedJob(jobId);
    setExpandedApp(null);
    setSearch("");
    setStatusFilter("all");
    setActionError(null);
    setApplications([]);
    loadApplications(jobId);
  };

  const handleStatusChange = async (
    appId: string,
    status: Application["status"]
  ) => {
    setUpdating(appId);
    setActionError(null);
    try {
      await EmployerService.updateApplicationStatus(appId, status);
      setApplications((prev) =>
        prev.map((a) =>
          a.application_id === appId ? { ...a, status } : a
        )
      );
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update application status"
      );
    } finally {
      setUpdating(null);
    }
  };

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return applications.filter((app) => {
      const details = app.job_seeker_details;
      const name = details?.full_name?.toLowerCase() ?? "";
      const email = details?.email?.toLowerCase() ?? "";
      const matchesSearch =
        !query || name.includes(query) || email.includes(query);
      const matchesStatus =
        statusFilter === "all" || app.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, search, statusFilter]);

  const counts: Record<StatusFilter, number> = {
    all: applications.length,
    pending: applications.filter((a) => a.status === "pending").length,
    reviewed: applications.filter((a) => a.status === "reviewed").length,
    accepted: applications.filter((a) => a.status === "accepted").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
  };

  const selectedJobData = jobs.find((j) => j.job_id === selectedJob) ?? null;

  return (
    <AppShell role="employer">
      <div className="flex flex-col gap-24">
        <div className="flex flex-col gap-4">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
            Applications
          </h1>
          <p className="font-body text-body-md text-text-muted">
            Review candidates, open their resumes, and move each application
            forward.
          </p>
        </div>

        {loading ? (
          <div
            role="status"
            aria-live="polite"
            className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-24"
          >
            <div className="flex flex-col gap-8">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-[76px] rounded-lg" />
              ))}
            </div>
            <div className="flex flex-col gap-16">
              <Skeleton className="h-[160px] rounded-lg" />
              <Skeleton className="h-[120px] rounded-lg" />
              <Skeleton className="h-[120px] rounded-lg" />
            </div>
            <span className="sr-only">Loading applications…</span>
          </div>
        ) : loadError ? (
          <ErrorState
            title="Unable to load your jobs"
            description={loadError}
            onRetry={loadJobs}
            action={{ label: "Back to dashboard", href: "/dashboard" }}
          />
        ) : jobs.length === 0 ? (
          <EmptyState
            icon={<Icon name="work" size={24} />}
            title="No jobs posted yet"
            description="Post a job to start receiving applications from candidates."
            action={{
              label: "Post a job",
              href: "/dashboard/employer/jobs/new",
            }}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-24 items-start">
            <aside aria-label="Select a job">
              <p className="mb-8 font-label text-label-md uppercase tracking-wide text-text-muted">
                Your jobs
              </p>
              <div className="flex gap-8 overflow-x-auto pb-8 lg:flex-col lg:overflow-visible lg:pb-0">
                {jobs.map((job) => {
                  const selected = selectedJob === job.job_id;
                  return (
                    <button
                      key={job.job_id}
                      type="button"
                      onClick={() => handleJobSelect(job.job_id)}
                      aria-pressed={selected}
                      className={cn(
                        "min-w-[220px] lg:min-w-0 shrink-0 rounded-lg border px-16 py-12 text-left transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                        selected
                          ? "border-primary bg-primary-subtle"
                          : "border-border bg-surface hover:bg-surface-subtle"
                      )}
                    >
                      <span
                        className={cn(
                          "block truncate font-label text-label-lg",
                          selected
                            ? "text-on-primary-subtle"
                            : "text-text"
                        )}
                      >
                        {job.title}
                      </span>
                      <span
                        className={cn(
                          "mt-4 block font-body text-body-sm",
                          selected
                            ? "text-on-primary-subtle"
                            : "text-text-muted"
                        )}
                      >
                        {formatJobType(job.job_type)} ·{" "}
                        {isJobClosed(job) ? "Closed" : "Active"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="flex min-w-0 flex-col gap-16">
              {selectedJobData && (
                <section className="rounded-lg border border-border bg-surface p-24 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-12">
                    <div className="min-w-0">
                      <h2 className="font-title text-title-lg text-text">
                        {selectedJobData.title}
                      </h2>
                      <p className="mt-4 font-body text-body-sm text-text-muted">
                        {formatJobType(selectedJobData.job_type)} ·{" "}
                        {[selectedJobData.location?.city, selectedJobData.location?.state]
                          .filter(Boolean)
                          .join(", ") || "Location not listed"}
                        {selectedJobData.expires_at
                          ? ` · Closes ${formatDate(selectedJobData.expires_at)}`
                          : ""}
                      </p>
                    </div>
                    <Badge
                      variant={
                        isJobClosed(selectedJobData)
                          ? "subtle"
                          : "success-subtle"
                      }
                    >
                      {isJobClosed(selectedJobData) ? "Closed" : "Active"}
                    </Badge>
                  </div>

                  <div
                    role="tablist"
                    aria-label="Applicant status filter"
                    className="mt-24 grid grid-cols-2 gap-8 sm:grid-cols-5"
                  >
                    {STATUS_FILTERS.map((key) => {
                      const active = statusFilter === key;
                      const label =
                        key === "all" ? "All" : STATUS_CONFIG[key].label;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setStatusFilter(key)}
                          className={cn(
                            "flex min-h-[76px] flex-col items-start justify-center gap-2 rounded-control border px-16 py-12 text-left transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                            active
                              ? "border-primary bg-primary-subtle text-on-primary-subtle"
                              : "border-border bg-surface text-text-muted hover:bg-surface-subtle hover:text-text"
                          )}
                        >
                          <span className="font-mono text-[18px] leading-6 font-semibold tabular-nums">
                            {counts[key]}
                          </span>
                          <span className="font-label text-label-md">
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              <div>
                <label
                  htmlFor="candidate-search"
                  className="mb-8 block font-label text-label-lg text-text"
                >
                  Search candidates
                </label>
                <div className="relative">
                  <Icon
                    name="search"
                    size={18}
                    className="pointer-events-none absolute left-16 top-1/2 -translate-y-1/2 text-text-muted"
                  />
                  <Input
                    id="candidate-search"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name or email"
                    className="pl-[44px]"
                  />
                </div>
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
                    className="inline-flex min-h-[44px] items-center px-8 font-label text-label-lg underline underline-offset-2"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {appsLoading ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-col gap-12"
                >
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-[96px] rounded-lg" />
                  ))}
                  <span className="sr-only">Loading candidates…</span>
                </div>
              ) : appsError ? (
                <ErrorState
                  title="Unable to load applications"
                  description={appsError}
                  onRetry={() =>
                    selectedJob && loadApplications(selectedJob)
                  }
                />
              ) : filtered.length === 0 ? (
                <EmptyState
                  icon={<Icon name="people" size={24} />}
                  title={
                    applications.length === 0
                      ? "No applications for this role yet"
                      : "No candidates match your filters"
                  }
                  description={
                    applications.length === 0
                      ? "Applications will appear here as candidates apply to this listing."
                      : "Try a different name, email, or status filter."
                  }
                  action={
                    applications.length > 0 &&
                    (search.trim() !== "" || statusFilter !== "all")
                      ? {
                          label: "Clear filters",
                          onClick: () => {
                            setSearch("");
                            setStatusFilter("all");
                          },
                        }
                      : undefined
                  }
                />
              ) : (
                <section
                  aria-label="Applicants list"
                  className="flex flex-col gap-12"
                >
                  {filtered.map((app) => {
                    const details = app.job_seeker_details;
                    const resume = app.resume_details;
                    const config =
                      STATUS_CONFIG[app.status] ?? STATUS_CONFIG.pending;
                    const isExpanded = expandedApp === app.application_id;
                    const isUpdating = updating === app.application_id;
                    const panelId = `applicant-panel-${app.application_id}`;
                    const fullName = details?.full_name || "Applicant";
                    const initials = fullName
                      .split(/\s+/)
                      .filter(Boolean)
                      .slice(0, 2)
                      .map((part) => part[0])
                      .join("")
                      .toUpperCase();

                    return (
                      <article
                        key={app.application_id}
                        className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm"
                      >
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-controls={panelId}
                          onClick={() =>
                            setExpandedApp(
                              isExpanded ? null : app.application_id
                            )
                          }
                          className="flex w-full items-center gap-12 px-16 py-16 text-left transition-colors duration-150 ease-out hover:bg-surface-subtle/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                        >
                          <span
                            aria-hidden="true"
                            className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full bg-primary-subtle font-label text-label-md text-on-primary-subtle"
                          >
                            {initials || "?"}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block break-words font-title text-title-md text-text">
                              {fullName}
                            </span>
                            <span className="mt-2 block truncate font-body text-body-sm text-text-muted">
                              {details?.email || "No email on file"}
                            </span>
                          </span>
                          <span className="hidden shrink-0 font-mono text-mono-sm text-text-muted sm:block">
                            {formatRelativeTime(app.applied_at)}
                          </span>
                          <Badge variant={config.variant} className="shrink-0">
                            {config.label}
                          </Badge>
                          <Icon
                            name="expand_more"
                            size={20}
                            className={cn(
                              "shrink-0 text-text-muted transition-transform duration-150 ease-out",
                              isExpanded && "rotate-180"
                            )}
                          />
                        </button>

                        {isExpanded && (
                          <div
                            id={panelId}
                            className="flex flex-col gap-20 border-t border-border px-16 py-20"
                          >
                            <div className="flex flex-wrap gap-16">
                              {details?.email && (
                                <a
                                  href={`mailto:${details.email}`}
                                  className="inline-flex min-h-[44px] items-center gap-8 font-body text-body-sm text-text-muted hover:text-primary transition-colors duration-150 ease-out"
                                >
                                  <Icon name="email" size={16} />
                                  {details.email}
                                </a>
                              )}
                              {details?.phone_number && (
                                <a
                                  href={`tel:${details.phone_number}`}
                                  className="inline-flex min-h-[44px] items-center gap-8 font-body text-body-sm text-text-muted hover:text-primary transition-colors duration-150 ease-out"
                                >
                                  <Icon name="phone" size={16} />
                                  {details.phone_number}
                                </a>
                              )}
                              <span className="inline-flex min-h-[44px] items-center gap-8 font-body text-body-sm text-text-muted">
                                <Icon name="calendar_today" size={16} />
                                Applied {formatDate(app.applied_at)}
                              </span>
                            </div>

                            {app.cover_letter && (
                              <div>
                                <h3 className="mb-8 font-label text-label-md uppercase tracking-wide text-text-muted">
                                  Cover letter
                                </h3>
                                <p className="whitespace-pre-line rounded-control border border-border bg-surface-subtle px-16 py-12 font-body text-body-md text-text">
                                  {app.cover_letter}
                                </p>
                              </div>
                            )}

                            {resume?.file_url ? (
                              <div className="flex flex-wrap items-center gap-8">
                                <a
                                  href={resume.file_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[44px] items-center gap-8 rounded-control border border-border px-16 py-8 font-label text-label-lg text-text hover:border-primary hover:text-primary transition-colors duration-150 ease-out"
                                >
                                  <Icon name="visibility" size={18} />
                                  Preview resume
                                </a>
                                <a
                                  href={resume.file_url}
                                  download={resume.file_name}
                                  className="inline-flex min-h-[44px] items-center gap-8 rounded-control border border-border px-16 py-8 font-label text-label-lg text-text hover:border-primary hover:text-primary transition-colors duration-150 ease-out"
                                >
                                  <Icon name="download" size={18} />
                                  Download
                                </a>
                                {resume.file_name && (
                                  <span className="font-body text-body-sm text-text-muted break-all">
                                    {resume.file_name}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <p className="flex items-center gap-8 font-body text-body-sm text-text-muted">
                                <Icon name="assignment" size={16} />
                                No resume attached to this application
                              </p>
                            )}

                            <div className="flex flex-wrap gap-8 border-t border-border pt-16">
                              {app.status !== "accepted" && (
                                <Button
                                  type="button"
                                  size="sm"
                                  disabled={isUpdating}
                                  onClick={() =>
                                    handleStatusChange(
                                      app.application_id,
                                      "accepted"
                                    )
                                  }
                                >
                                  <Icon name="check_circle" size={18} />
                                  {isUpdating ? "Updating…" : "Accept"}
                                </Button>
                              )}
                              {app.status !== "reviewed" && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  disabled={isUpdating}
                                  onClick={() =>
                                    handleStatusChange(
                                      app.application_id,
                                      "reviewed"
                                    )
                                  }
                                >
                                  <Icon name="visibility" size={18} />
                                  {isUpdating ? "Updating…" : "Mark reviewed"}
                                </Button>
                              )}
                              {app.status !== "pending" && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="secondary"
                                  disabled={isUpdating}
                                  onClick={() =>
                                    handleStatusChange(
                                      app.application_id,
                                      "pending"
                                    )
                                  }
                                >
                                  <Icon name="schedule" size={18} />
                                  {isUpdating
                                    ? "Updating…"
                                    : "Reset to pending"}
                                </Button>
                              )}
                              {app.status !== "rejected" && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="danger"
                                  disabled={isUpdating}
                                  onClick={() =>
                                    handleStatusChange(
                                      app.application_id,
                                      "rejected"
                                    )
                                  }
                                >
                                  <Icon name="cancel" size={18} />
                                  {isUpdating ? "Updating…" : "Reject"}
                                </Button>
                              )}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </section>
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

export default EmployerApplicationsPageContent;
