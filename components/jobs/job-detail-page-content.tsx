"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { useAuth } from "@/lib/hooks/use-auth";
import { JobService } from "@/lib/services/job";
import { ApplicationService } from "@/lib/services/application";
import { EmployerService } from "@/lib/services/employer";
import type { Job, Application } from "@/lib/types/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/ui/error-state";
import { JobCard } from "@/components/jobs/job-card";
import { getCachedEmployer } from "@/lib/cache";
import { formatRelativeTime, formatDate } from "@/lib/utils";
import { formatSalary } from "@/lib/utils/job";

const JOB_TYPE_LABELS: Record<string, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  remote: "Remote",
  contract: "Contract",
  freelance: "Freelance",
};

const STATUS_META: Record<
  string,
  { label: string; variant: "warning-subtle" | "info-subtle" | "success-subtle" | "danger-subtle" }
> = {
  pending: { label: "Pending review", variant: "warning-subtle" },
  reviewed: { label: "Under review", variant: "info-subtle" },
  accepted: { label: "Accepted", variant: "success-subtle" },
  rejected: { label: "Not selected", variant: "danger-subtle" },
};

interface JobDetailPageProps {
  jobId: string;
}

export function JobDetailPageContent({ jobId }: JobDetailPageProps) {
  const { isAuthenticated, user, isLoading: authLoading } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [employer, setEmployer] = useState<{
    company_name: string;
    company_description?: string | null;
    website?: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [needsOwnerFallback, setNeedsOwnerFallback] = useState(false);
  const authRef = useRef({ user, isLoading: authLoading });
  const deferredPublicErrorRef = useRef<Error | null>(null);

  useEffect(() => {
    authRef.current = { user, isLoading: authLoading };
  }, [user, authLoading]);

  const [existingApplication, setExistingApplication] = useState<
    Application | null
  >(null);
  const [similarJobs, setSimilarJobs] = useState<Job[]>([]);
  const [similarLoading, setSimilarLoading] = useState(false);
  const [similarError, setSimilarError] = useState<string | null>(null);

  const isSeeker = user?.role === "job_seeker";
  const isEmployer = isAuthenticated && user?.role === "employer";

  const isClosed = Boolean(
    job && (!job.is_active || (job.expires_at && new Date(job.expires_at) < new Date()))
  );
  const closingSoon = Boolean(
    job?.is_active &&
      job?.expires_at &&
      new Date(job.expires_at) > new Date() &&
      new Date(job.expires_at) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  );

  const loadJob = useCallback(async (ownerFallbackOnly = false) => {
    setLoading(true);
    setError(null);
    setNeedsOwnerFallback(false);
    let deferForAuth = false;
    try {
      let jobRes: Job;
      if (ownerFallbackOnly) {
        // Auth has settled after the public lookup failed. Retry only the
        // owner-scoped endpoint for employers; do not re-hit the public job
        // detail endpoint a second time.
        const { user: currentUser } = authRef.current;
        const fallbackError =
          deferredPublicErrorRef.current ?? new Error("Failed to load job");
        if (currentUser?.role !== "employer") throw fallbackError;
        const ownedJob = await EmployerService.getJobById(jobId).catch(
          () => null
        );
        if (!ownedJob || ownedJob.employer !== currentUser.user_id) {
          throw fallbackError;
        }
        jobRes = ownedJob;
      } else {
        try {
          jobRes = await JobService.getJobById(jobId);
        } catch (publicError) {
          const {
            user: currentUser,
            isLoading: isAuthLoading,
          } = authRef.current;
          if (isAuthLoading) {
            deferredPublicErrorRef.current =
              publicError instanceof Error
                ? publicError
                : new Error("Failed to load job");
            deferForAuth = true;
            setNeedsOwnerFallback(true);
            return;
          }
          if (currentUser?.role !== "employer") throw publicError;
          const ownedJob = await EmployerService.getJobById(jobId).catch(
            () => null
          );
          if (!ownedJob || ownedJob.employer !== currentUser.user_id) {
            throw publicError;
          }
          jobRes = ownedJob;
        }
      }
      setJob(jobRes);
      if (jobRes.employer) {
        const emp = await getCachedEmployer(jobRes.employer);
        setEmployer(
          emp
            ? {
                company_name: emp.company_name,
                company_description: emp.company_description ?? null,
                website: emp.website ?? null,
              }
            : null
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load job");
    } finally {
      if (!deferForAuth) setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  useEffect(() => {
    if (!authLoading && needsOwnerFallback) {
      loadJob(true);
    }
  }, [authLoading, needsOwnerFallback, loadJob]);

  useEffect(() => {
    if (!isSeeker || !user) return;
    let active = true;
    ApplicationService.getAllApplications()
      .then((apps) => {
        if (!active) return;
        const app = apps.find((a) => a.job === jobId);
        setExistingApplication(app ?? null);
      })
      .catch(() => {
        // Non-critical
      });
    return () => {
      active = false;
    };
  }, [isSeeker, user, jobId]);

  useEffect(() => {
    if (!job?.category?.category_id) return;
    let active = true;
    setSimilarLoading(true);
    setSimilarError(null);
    JobService.getJobs(1, { category: job.category.category_id })
      .then((res) => {
        if (!active) return;
        setSimilarJobs(
          (res.results ?? [])
            .filter((item) => item.job_id !== jobId)
            .slice(0, 3)
        );
      })
      .catch((err) => {
        if (!active) return;
        setSimilarError(
          err instanceof Error ? err.message : "Failed to load similar jobs"
        );
      })
      .finally(() => {
        if (active) setSimilarLoading(false);
      });
    return () => {
      active = false;
    };
  }, [job?.category?.category_id, jobId]);

  if (loading) {
    return (
      <main className="bg-bg min-h-screen flex-1">
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 py-32">
          <div className="h-16 w-64 rounded bg-surface-subtle animate-pulse mb-24" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-32 items-start">
            <div className="lg:col-span-8 h-[520px] rounded-card border border-border bg-surface animate-pulse" />
            <div className="lg:col-span-4 flex flex-col gap-24">
              <div className="h-[380px] rounded-card border border-border bg-surface animate-pulse" />
              <div className="h-[160px] rounded-card border border-border bg-surface animate-pulse" />
            </div>
          </div>
          <p className="sr-only" role="status">Loading job details…</p>
        </div>
      </main>
    );
  }

  if (error || !job) {
    return (
      <main className="bg-bg min-h-screen flex-1">
        <div className="max-w-[1280px] mx-auto px-16 lg:px-24 py-32">
          <div className="max-w-2xl mx-auto">
            <ErrorState
              title="We couldn't load this job"
              description={error || "The job posting could not be found. It may have been removed."}
              action={{ label: "Browse all jobs", href: "/jobs" }}
            />
          </div>
        </div>
      </main>
    );
  }

  const location = [job.location?.city, job.location?.state]
    .filter(Boolean)
    .join(", ");
  const jobTypeLabel = JOB_TYPE_LABELS[job.job_type] ?? job.job_type;
  const posted = formatRelativeTime(job.posted_at);
  const companyName =
    job.company_name?.trim() || employer?.company_name?.trim() || "Company";
  const initial = (companyName[0] || job.title[0] || "?").toUpperCase();
  const canApply = Boolean(isSeeker && isAuthenticated && !existingApplication);
  const statusMeta = existingApplication?.status
    ? STATUS_META[existingApplication.status]
    : undefined;
  const applyHref = `/login?callback=${encodeURIComponent(`/jobs/${jobId}`)}`;

  return (
    <main className="bg-bg min-h-screen flex-1">
      <div className="max-w-[1280px] w-full mx-auto px-16 lg:px-24 py-32">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-8 text-text-muted mb-24"
        >
          <Link
            href="/jobs"
            className="font-label text-label-md hover:text-primary transition-colors duration-150 ease-out"
          >
            Find jobs
          </Link>
          <Icon name="chevron_right" size={16} />
          <Link
            href={`/jobs?category=${job.category.category_id}`}
            className="font-label text-label-md hover:text-primary transition-colors duration-150 ease-out"
          >
            {job.category.name}
          </Link>
          <Icon name="chevron_right" size={16} />
          <span
            aria-current="page"
            className="font-label text-label-md text-text"
          >
            {job.title}
          </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-32 items-start">
          {/* Left column: job description */}
          <article className="lg:col-span-8 bg-surface border border-border rounded-card overflow-hidden shadow-sm flex flex-col">
            <header className="bg-primary-subtle/70 dark:bg-primary-subtle/40 border-b border-border p-24 md:p-32 flex flex-col gap-16">
              <div className="flex flex-wrap items-center justify-between gap-8">
                <span className="inline-flex items-center gap-8">
                  {isClosed ? (
                    <Badge variant="danger-subtle">Closed</Badge>
                  ) : closingSoon ? (
                    <Badge variant="warning-subtle">Closing soon</Badge>
                  ) : (
                    <Badge variant="secondary">{jobTypeLabel}</Badge>
                  )}
                </span>
                <span
                  className="font-label text-label-sm text-on-primary-subtle tabular-nums"
                  title={formatDate(job.posted_at)}
                >
                  Posted {posted}
                </span>
              </div>

              <div className="flex items-start gap-16">
                <div
                  className="w-[56px] h-[56px] rounded-control bg-primary text-primary-foreground flex items-center justify-center font-headline text-headline-sm shrink-0 shadow-sm"
                  aria-hidden="true"
                >
                  {initial}
                </div>
                <div className="flex flex-col gap-4 min-w-0">
                  <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-text text-balance">
                    {job.title}
                  </h1>
                  <p className="font-body text-body-lg text-on-primary-subtle">
                    {companyName}
                    {location ? ` · ${location}` : ""}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-8 pt-4">
                <Badge variant="secondary">{jobTypeLabel}</Badge>
                <Badge variant="secondary">{job.category.name}</Badge>
                {closingSoon && !isClosed && (
                  <Badge variant="warning-subtle">Closing soon</Badge>
                )}
              </div>
            </header>

            <div className="p-24 md:p-32 flex flex-col gap-24 max-w-prose">
              <section className="flex flex-col gap-8">
                <h2 className="font-title text-title-lg text-text">
                  About the role
                </h2>
                {job.description?.trim() ? (
                  <p className="font-body text-body-lg text-text text-pretty whitespace-pre-line">
                    {job.description}
                  </p>
                ) : (
                  <p className="font-body text-body-lg text-text-muted">
                    This employer hasn&apos;t added a role description yet.
                  </p>
                )}
              </section>
            </div>
          </article>

          {/* Right column: sticky apply card + company summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-24">
            {!isEmployer && (
            <div className="bg-surface border border-border rounded-card p-24 shadow-sm flex flex-col gap-24">
              <div className="flex flex-col gap-16">
                <div className="flex items-center justify-between gap-16">
                  <span className="font-label text-label-md text-text-muted">
                    Compensation
                  </span>
                  <span className="font-mono text-mono-sm text-text tabular-nums font-semibold text-right">
                    {formatSalary(job)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-16">
                  <span className="font-label text-label-md text-text-muted">
                    Job type
                  </span>
                  <span className="font-body text-body-md text-text text-right">
                    {jobTypeLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-16">
                  <span className="font-label text-label-md text-text-muted">
                    Location
                  </span>
                  <span className="font-body text-body-md text-text text-right">
                    {location || "Not specified"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-16">
                  <span className="font-label text-label-md text-text-muted">
                    Posted
                  </span>
                  <span className="font-body text-body-md text-text tabular-nums text-right">
                    {posted}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-16">
                  <span className="font-label text-label-md text-text-muted">
                    Deadline
                  </span>
                  <span className="font-body text-body-md text-text tabular-nums text-right">
                    {job.expires_at ? formatDate(job.expires_at) : "Not specified"}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-8 pt-16 border-t border-border">
                {isClosed ? (
                  <>
                    <Button type="button" disabled className="w-full">
                      Applications closed
                    </Button>
                    <p className="font-label text-label-sm text-text-muted text-center">
                      This role is no longer accepting applications.
                    </p>
                  </>
                ) : existingApplication ? (
                  <>
                    <div className="flex items-center justify-between gap-8">
                      <span className="font-label text-label-md text-text-muted">
                        Your application
                      </span>
                      {statusMeta ? (
                        <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                      ) : null}
                    </div>
                    <Button asChild variant="secondary" className="w-full">
                      <Link href="/dashboard/applications">
                        View application status
                        <Icon name="arrow_forward" size={18} />
                      </Link>
                    </Button>
                  </>
                ) : canApply ? (
                  <>
                    <Button asChild className="w-full">
                      <Link href={`/jobs/${jobId}/apply`}>
                        Apply now
                        <Icon name="arrow_forward" size={18} />
                      </Link>
                    </Button>
                    <p className="font-label text-label-sm text-text-muted text-center">
                      Select your resume on the next page
                    </p>
                  </>
                ) : isAuthenticated ? (
                  <>
                    <Button type="button" disabled className="w-full">
                      Job seeker account required
                    </Button>
                    <p className="font-label text-label-sm text-text-muted text-center">
                      Sign in with a job seeker account to apply.
                    </p>
                  </>
                ) : (
                  <>
                    <Button asChild className="w-full">
                      <Link href={applyHref}>
                        Sign in to apply
                        <Icon name="arrow_forward" size={18} />
                      </Link>
                    </Button>
                    <p className="font-label text-label-sm text-text-muted text-center">
                      You&apos;ll come back to this role after signing in.
                    </p>
                  </>
                )}
              </div>
            </div>
            )}

            {employer && (
              <div className="bg-surface border border-border rounded-card p-24 shadow-sm flex flex-col gap-8">
                <h3 className="font-title text-title-md text-text">
                  About {companyName}
                </h3>
                {employer.company_description ? (
                  <p className="font-body text-body-md text-text-muted">
                    {employer.company_description}
                  </p>
                ) : (
                  <p className="font-body text-body-md text-text-muted">
                    This employer hasn&apos;t added a company description yet.
                  </p>
                )}
                {employer.website && /^https?:\/\//i.test(employer.website) && (
                  <a
                    href={employer.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-4 font-label text-label-lg text-primary hover:underline mt-8 w-fit"
                  >
                    Visit website
                    <Icon name="open_in_new" size={16} />
                  </a>
                )}
              </div>
            )}
          </aside>
        </div>

        {/* Similar jobs */}
        <section
          aria-labelledby="similar-jobs-heading"
          className="mt-48 flex flex-col gap-16"
        >
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <h2
                id="similar-jobs-heading"
                className="font-headline text-headline-sm md:text-headline-md text-text"
              >
                Similar jobs
              </h2>
              <p className="font-body text-body-md text-text-muted mt-4">
                More roles in {job.category.name}
              </p>
            </div>
            <Link
              href={`/jobs?category=${job.category.category_id}`}
              className="font-label text-label-lg text-primary hover:underline inline-flex items-center gap-4"
            >
              View all
              <Icon name="arrow_forward" size={16} />
            </Link>
          </div>

          {similarLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-[220px] rounded-card border border-border bg-surface animate-pulse"
                />
              ))}
            </div>
          ) : similarError ? (
            <div className="rounded-card border border-border bg-surface p-16 font-body text-body-md text-text-muted">
              Couldn&apos;t load similar jobs right now.
            </div>
          ) : similarJobs.length === 0 ? (
            <div className="rounded-card border border-border bg-surface p-24 font-body text-body-md text-text-muted">
              No other open roles in this category right now.{" "}
              <Link href="/jobs" className="text-primary hover:underline">
                Browse all jobs
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
              {similarJobs.map((item) => (
                <JobCard key={item.job_id} job={item} />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default JobDetailPageContent;
