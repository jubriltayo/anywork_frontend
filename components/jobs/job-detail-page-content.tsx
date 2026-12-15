"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { useAuth } from "@/lib/hooks/use-auth";
import { JobService } from "@/lib/services/job";
import { JobSeekerService } from "@/lib/services/job-seeker";
import { useNotifications } from "@/lib/contexts/notification-context";
import type { Job, Resume, Application } from "@/lib/types/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Drawer } from "@/components/ui/drawer";
import { Textarea } from "@/components/ui/textarea";
import { getCachedEmployer } from "@/lib/cache";
import { formatRelativeTime } from "@/lib/utils";
import { useToastUI } from "@/components/ui/toast";

const JOB_TYPE_LABELS: Record<string, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  remote: "Remote",
  contract: "Contract",
  freelance: "Freelance",
};

interface JobDetailPageProps {
  jobId: string;
}

export function JobDetailPageContent({ jobId }: JobDetailPageProps) {
  const { isAuthenticated, user } = useAuth();
  const { unreadCount } = useNotifications();
  const { toast } = useToastUI();
  const router = useRouter();

  const [job, setJob] = useState<Job | null>(null);
  const [employer, setEmployer] = useState<{
    company_name: string;
    company_description?: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [applyOpen, setApplyOpen] = useState(false);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResume, setSelectedResume] = useState<string | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState("");

  const [existingApplication, setExistingApplication] = useState<
    Application | null
  >(null);

  const isSeeker = user?.role === "job_seeker";

  const isClosed = Boolean(
    !job?.is_active || (job?.expires_at && new Date(job.expires_at) < new Date())
  );
  const closingSoon = Boolean(
    job?.is_active &&
      job?.expires_at &&
      new Date(job.expires_at) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  );

  const loadJob = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const jobRes = await JobService.getJobById(jobId);
      setJob(jobRes);
      if (jobRes.employer) {
        const emp = await getCachedEmployer(jobRes.employer);
        setEmployer(
          emp
            ? {
                company_name: emp.company_name,
                company_description: emp.company_description ?? null,
              }
            : null
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load job");
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  useEffect(() => {
    if (!isSeeker || !user) return;
    JobSeekerService.getApplications()
      .then((res) => {
        const app = res.results.find((a) => a.job === jobId);
        setExistingApplication(app ?? null);
      })
      .catch(() => {
        // Non-critical
      });
  }, [isSeeker, user, jobId]);

  const loadResumes = useCallback(async () => {
    if (!isSeeker) return;
    try {
      const res = await JobSeekerService.getResumes();
      setResumes(res.results);
      if (res.results.length > 0 && !selectedResume) {
        setSelectedResume(res.results[0].resume_id);
      }
    } catch {
      // Non-critical
    }
  }, [isSeeker, selectedResume]);

  useEffect(() => {
    if (applyOpen) loadResumes();
  }, [applyOpen, loadResumes]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResume) {
      setApplyError("Please select a resume");
      return;
    }
    if (!user) {
      setApplyError("Please sign in to apply");
      return;
    }
    setApplyError("");
    setApplying(true);
    try {
      await JobSeekerService.createApplication({
        job_seeker: user.user_id,
        job: jobId,
        resume: selectedResume,
        cover_letter: coverLetter,
      });
      setApplying(false);
      setApplyOpen(false);
      setExistingApplication({} as Application);
      toast({
        title: "Application submitted",
        description: `Your application for ${job?.title} has been sent.`,
        variant: "success",
      });
      router.push("/dashboard/applications");
    } catch (err) {
      setApplying(false);
      setApplyError(
        err instanceof Error ? err.message : "Failed to submit application"
      );
    }
  };

  if (loading) {
    return (
      <main className="bg-bg min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 rounded-full border-2 border-border border-t-primary animate-spin" />
          <p className="font-body text-body-md text-text-muted">Loading job…</p>
        </div>
      </main>
    );
  }

  if (error || !job) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-2xl mx-auto">
          <ErrorState
            title="Job not found"
            description={error || "The job posting could not be found."}
            onRetry={{ label: "Browse jobs", href: "/jobs" }}
          />
        </div>
      </main>
    );
  }

  const location = `${job.location.city}, ${job.location.state}`;
  const jobTypeLabel = JOB_TYPE_LABELS[job.job_type] ?? job.job_type;
  const posted = formatRelativeTime(job.posted_at);
  const canApply = Boolean(
    isSeeker && isAuthenticated && !existingApplication
  );

  return (
    <main className="bg-bg min-h-screen pb-20 flex-1">
      <div className="max-w-[1280px] mx-auto px-16 lg:px-24 py-48">
        {/* Header + back */}
        <div className="flex items-center gap-4 mb-48">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 rounded-card border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-primary hover:text-primary-foreground transition-colors duration-150 ease-out"
          >
            <Icon name="arrow_back" size="18px" />
            Back to jobs
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-48 items-start">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-8 flex flex-col gap-48">
            <article className="rounded-card border border-border bg-surface shadow-soft overflow-hidden flex flex-col">
              <header className="bg-primary-subtle/70 dark:bg-dark-primary-subtle/40 border-b border-border dark:border-border p-32 md:p-48 flex flex-col gap-32">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <Badge variant="subtle" className="text-[11px]">
                    Featured role
                  </Badge>
                  <span className="font-label text-label-sm text-primary-subtle dark:text-dark-on-primary-subtle tabular-nums">
                    Posted {posted}
                  </span>
                </div>
                <div className="flex items-start gap-16">
                  <div className="w-14 h-14 rounded bg-primary dark:bg-dark-primary text-primary-foreground dark:text-dark-on-primary flex items-center justify-center font-headline text-headline-sm shrink-0 shadow-sm">
                    {employer?.company_name?.[0] ?? job.title[0]}
                  </div>
                  <div className="flex flex-col gap-2">
                    <h1 className="font-display text-headline-lg-mobile md:text-headline-md text-text text-balance">
                      {job.title}
                    </h1>
                    <p className="font-body text-body-lg text-primary-subtle dark:text-dark-on-primary-subtle">
                      {employer?.company_name ?? "Employer"} · {location}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Badge variant="subtle" className="text-[11px]">
                    {jobTypeLabel}
                  </Badge>
                  <Badge variant="subtle" className="text-[11px]">
                    {job.category.name}
                  </Badge>
                  {closingSoon && (
                    <Badge variant="warning-subtle" className="text-[11px]">
                      Closing in 5 days
                    </Badge>
                  )}
                </div>
              </header>

              <div className="p-32 md:p-48 flex flex-col gap-48 max-w-prose">
                <section className="flex flex-col gap-4">
                  <h2 className="font-title text-title-lg text-text">
                    About the role
                  </h2>
                  <p className="font-body text-body-lg text-text">
                    {job.description}
                  </p>
                </section>
              </div>
            </article>

            {/* Similar jobs */}
            <section>
              <h2 className="font-display text-headline-sm text-text">
                Similar jobs
              </h2>
              <div className="h-80 rounded-card border border-border bg-surface p-4 flex items-center justify-center text-text-muted text-sm">
                Similar roles in {job.category.name} coming soon
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: sticky apply card */}
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <ApplyCard
                job={job}
                isClosed={isClosed}
                canApply={canApply}
                existingApplication={existingApplication}
                onApplyClick={() => setApplyOpen(true)}
              />
            </div>
          </div>

          {/* Mobile: apply card at bottom */}
          <div className="lg:hidden mt-48">
            <ApplyCard
              job={job}
              isClosed={isClosed}
              canApply={canApply}
              existingApplication={existingApplication}
              onApplyClick={() => setApplyOpen(true)}
            />
          </div>
        </div>
      </div>

      {/* Apply drawer */}
      <Drawer open={applyOpen} onOpenChange={setApplyOpen} side="right">
        <div className="p-0 flex flex-col h-full">
          <div className="flex items-center justify-between p-6 border-b border-border bg-surface">
            <h2 className="font-display text-xl font-bold text-text">
              Apply to {job.title}
            </h2>
            <button
              onClick={() => setApplyOpen(false)}
              className="rounded-md p-2 text-text-muted hover:text-text hover:bg-surface-subtle transition-colors duration-150 ease-out"
              aria-label="Close"
            >
              <Icon name="close" size="20px" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-32 space-y-32">
            <div className="rounded-lg border border-border/50 bg-muted/50 p-4 mb-2">
              <div className="flex items-start gap-4">
                <Icon name="assignment" className="w-5 h-5 text-text-muted shrink-0" />
                <div>
                  <p className="font-text font-semibold text-sm">Application</p>
                  <p className="font-body text-body-sm text-text-muted">
                    Applying to {job.title} at{" "}
                    {employer?.company_name ?? "the company"}
                  </p>
                </div>
              </div>
            </div>

            {resumes.length === 0 ? (
              <div className="rounded-card border border-border bg-surface p-48 text-center">
                <p className="font-body text-body-md text-text-muted mb-16">
                  You haven't uploaded a resume yet.
                </p>
                <Button asChild className="w-full" onClick={() => setApplyOpen(false)}>
                  <Link href="/dashboard/job-seeker/profile">
                    Upload a resume
                  </Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-32">
                <div>
                  <p className="font-text font-semibold text-sm mb-8">
                    Choose a resume
                  </p>
                  <div className="space-y-4">
                    {resumes.map((r) => (
                      <button
                        key={r.resume_id}
                        type="button"
                        onClick={() => setSelectedResume(r.resume_id)}
                        className={`w-full flex items-center gap-4 px-4 py-3 rounded-lg border text-left transition-colors ${
                          selectedResume === r.resume_id
                            ? "border-primary bg-primary/5"
                            : "border-border text-text hover:bg-surface-subtle"
                        }`}
                      >
                        <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground shrink-0">
                          <Icon name="assignment" className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-text font-medium text-sm truncate">
                            Resume
                          </p>
                          <p className="font-body text-body-sm text-text-muted truncate">
                            Uploaded {new Date(r.uploaded_at).toLocaleDateString()}
                          </p>
                        </div>
                        {selectedResume === r.resume_id && (
                          <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-[10px]">
                            ✓
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="font-text font-semibold text-sm mb-8 block">
                    Cover letter
                  </label>
                  <Textarea
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Why are you a great fit for this role? What excites you about it?"
                    rows={5}
                    className="w-full"
                  />
                  <p className="font-body text-body-xs text-text-muted mt-1">
                    {coverLetter.length} characters
                  </p>
                </div>

                {applyError && (
                  <div className="rounded-lg border border-danger/20 bg-danger/10 p-4 text-danger text-sm">
                    {applyError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={applying || !selectedResume}
                  className="w-full flex items-center justify-center gap-2 px-24 py-3.5 rounded bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {applying ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-primary-foreground/30 animate-spin" />
                      Submitting…
                    </span>
                  ) : (
                    <>
                      Submit application
                      <Icon name="arrow_forward" size="20px" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          <div className="p-4 border-t border-border/50 bg-surface/50">
            <p className="font-body text-body-sm text-text-muted text-center">
              Already applied? Check your application status in{" "}
              <Link
                href="/dashboard/applications"
                className="font-text font-medium text-primary hover:underline"
              >
                My Applications
              </Link>
            </p>
          </div>
        </div>
      </Drawer>
    </main>
  );
}

function ApplyCard({
  job,
  isClosed,
  canApply,
  existingApplication,
  onApplyClick,
}: {
  job: Job;
  isClosed: boolean;
  canApply: boolean;
  existingApplication: Application | null;
  onApplyClick: () => void;
}) {
  const jobTypeLabel = {
    "full-time": "Full-time",
    "part-time": "Part-time",
    remote: "Remote",
    contract: "Contract",
    freelance: "Freelance",
  }[job.job_type] ?? job.job_type;

  const location = `${job.location.city}, ${job.location.state}`;
  const expires = job.expires_at
    ? new Date(job.expires_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Not specified";

  const statusLabel = existingApplication?.status
    ? {
        pending: "Pending",
        reviewed: "Reviewed",
        accepted: "Accepted",
        rejected: "Rejected",
      }[existingApplication.status as keyof typeof STATUS_LABELS] ??
      existingApplication.status
    : null;

  const STATUS_LABELS = {
    pending: "Pending",
    reviewed: "Reviewed",
    accepted: "Accepted",
    rejected: "Rejected",
  } as const;

  return (
    <div className="rounded-card border border-border bg-surface shadow-soft p-32">
      <div className="space-y-32">
        <div className="space-y-32">
          <div className="flex items-center justify-between">
            <span className="font-text font-sm text-text-muted uppercase tracking-wider">
              Compensation
            </span>
            <span className="font-mono text-mono-sm text-text font-semibold tabular-nums">
              {job.salary_range ?? "Not specified"}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-text font-sm text-text-muted uppercase tracking-wider">
              Job type
            </span>
            <span className="font-body text-body-md text-text">{jobTypeLabel}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-text font-sm text-text-muted uppercase tracking-wider">
              Location
            </span>
            <span className="font-body text-body-md text-text">{location}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-text font-sm text-text-muted uppercase tracking-wider">
              Posted
            </span>
            <span className="font-body text-body-md text-text tabular-nums">
              {formatRelativeTime(job.posted_at)}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="font-text font-sm text-text-muted uppercase tracking-wider">
              Deadline
            </span>
            <span className="font-body text-body-md text-text tabular-nums">
              {expires}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-4 pt-32 border-t border-border dark:border-border">
          <button
            type="button"
            className="w-full inline-flex items-center justify-center min-h-[44px] px-24 py-2 rounded bg-primary text-primary-foreground font-semibold hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 ease-out"
            onClick={onApplyClick}
            disabled={isClosed || !canApply || Boolean(existingApplication)}
          >
            {isClosed ? "Applications closed" : existingApplication ? `${statusLabel} · View status` : canApply ? "Apply now" : "Sign in to apply"}
            {canApply && !isClosed && !existingApplication && (
              <Icon name="arrow_forward" size="20px" />
            )}
          </button>
          <p className="font-label text-label-sm text-text-muted text-center">
            Select your resume on the next step
          </p>
        </div>
      </div>
    </div>
  );
}

function ErrorState({
  title,
  description,
  onRetry,
}: {
  title: string;
  description: string;
  onRetry: { label: string; href: string };
}) {
  return (
    <div className="flex flex-col items-center justify-center py-48 text-center">
      <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center mb-16 text-danger">
        <Icon name="error" className="w-8 h-8" />
      </div>
      <h3 className="font-display font-bold text-lg text-text mb-4">
        {title}
      </h3>
      <p className="font-body text-body-sm text-text-muted max-w-xs mb-48">
        {description}
      </p>
      <Link
        href={onRetry.href}
        className="inline-flex items-center gap-2 px-16 py-3.5 rounded border border-primary text-primary text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-colors duration-150 ease-out"
      >
        {onRetry.label} <Icon name="arrow_forward" size="18px" />
      </Link>
    </div>
  );
}
