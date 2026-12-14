"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MapPin,
  BanknoteIcon,
  Clock,
  Calendar,
  Briefcase,
  Tag,
  ArrowRight,
  FileText,
  ChevronRight,
} from "lucide-react";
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
import { formatRelativeTime, formatDate } from "@/lib/utils";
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
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Apply drawer state
  const [applyOpen, setApplyOpen] = useState(false);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedResume, setSelectedResume] = useState<string | null>(null);
  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState("");

  // Already-applied state
  const [existingApplication, setExistingApplication] = useState<
    Application | null
  >(null);

  const isSeeker = user?.role === "job_seeker";

  const isClosed = Boolean(
    !job?.is_active ||
      (job?.expires_at && new Date(job.expires_at) < new Date())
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
      const [jobRes, empRes] = await Promise.all([
        JobService.getJobById(jobId),
        jobId && getCachedEmployer("") // placeholder, replaced below
      ]);
      setJob(jobRes);
      // Fetch employer separately (employer is a UUID user id)
      if (jobRes.employer) {
        const emp = await getCachedEmployer(jobRes.employer);
        setEmployer(emp ? { company_name: emp.company_name } : null);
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

  // Check if seeker already applied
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
      setExistingApplication({} as Application); // mark as applied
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
      <main className="bg-background min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-border border-t-primary animate-spin" />
          <p className="text-text-muted text-sm">Loading job…</p>
        </div>
      </main>
    );
  }

  if (error || !job) {
    return (
      <main className="bg-background min-h-screen pt-24 pb-20 px-6">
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
  const expires = formatDate(job.expires_at);
  const canApply = Boolean(
    isSeeker && isAuthenticated && !existingApplication
  );

  return (
    <main className="bg-background min-h-screen pb-20">
      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header + back */}
        <div className="flex items-center gap-3 mb-8">
          <Link
            href="/jobs"
            className="flex items-center gap-2 rounded-card border border-border bg-surface px-4 py-2 text-sm font-medium text-text hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to jobs
          </Link>
        </div>

        <div className="grid lg:grid-cols-[1fr_320px] gap-10">
          {/* LEFT COLUMN */}
          <div className="flex flex-col gap-8">
            <article className="rounded-card border border-border bg-surface shadow-soft p-8">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <Avatar
                    name={employer?.company_name ?? job.title}
                    size={44}
                  />
                  <div>
                    <p className="text-text font-semibold text-sm leading-tight">
                      {employer?.company_name ?? "Employer"}
                    </p>
                    <p className="text-text-muted text-xs">
                      {job.category.name}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {isClosed ? (
                    <Badge variant="destructive" className="text-xs">
                      Closed
                    </Badge>
                  ) : closingSoon ? (
                    <Badge variant="outline" className="text-xs">
                      Closing soon
                    </Badge>
                  ) : (
                    <Badge variant="default" className="text-xs">
                      Actively hiring
                    </Badge>
                  )}
                </div>
              </div>

              <h1 className="font-display text-3xl md:text-4xl font-bold text-text tracking-tight mb-4">
                {job.title}
              </h1>

              {/* Meta grid */}
              <div className="grid md:grid-cols-3 gap-4 mb-8">
                <div className="rounded-lg border border-border/50 bg-muted/50 p-4">
                  <p className="text-text-muted text-xs font-semibold uppercase tracking-wider mb-1">
                    Type
                  </p>
                  <p className="text-text text-sm font-medium">{jobTypeLabel}</p>
                </div>
                <div className="rounded-lg border border-border/50 bg-muted/50 p-4">
                  <p className="text-text-muted text-xs font-semibold uppercase tracking-wider mb-1">
                    Location
                  </p>
                  <p className="text-text text-sm font-medium flex items-center gap-1.5">
                    <MapPin className="w-3 h-3 text-text-muted" />
                    {location}
                  </p>
                </div>
                <div className="rounded-lg border border-border/50 bg-muted/50 p-4">
                  <p className="text-text-muted text-xs font-semibold uppercase tracking-wider mb-1">
                    Salary
                  </p>
                  <p className="text-text text-sm font-medium">
                    {job.salary_range || "Not specified"}
                  </p>
                </div>
                <div className="rounded-lg border border-border/50 bg-muted/50 p-4 md:col-span-3">
                  <p className="text-text-muted text-xs font-semibold uppercase tracking-wider mb-1">
                    Category
                  </p>
                  <p className="text-text text-sm font-medium flex items-center gap-1.5">
                    <Tag className="w-3 h-3 text-text-muted" />
                    {job.category.name}
                  </p>
                </div>
                <div className="rounded-lg border border-border/50 bg-muted/50 p-4">
                  <p className="text-text-muted text-xs font-semibold uppercase tracking-wider mb-1">
                    Posted
                  </p>
                  <p className="text-text text-sm font-medium">{posted}</p>
                </div>
                <div className="rounded-lg border border-border/50 bg-muted/50 p-4">
                  <p className="text-text-muted text-xs font-semibold uppercase tracking-wider mb-1">
                    Deadline
                  </p>
                  <p className="text-text text-sm font-medium">
                    {expires}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h2 className="font-display text-xl font-bold text-text mb-4">
                  About this role
                </h2>
                <div className="text-text-muted text-sm leading-relaxed whitespace-pre-wrap prose prose-sm:max-w-none">
                  {job.description}
                </div>
              </div>
            </article>

            {/* Similar jobs */}
            <section>
              <h2 className="font-display text-xl font-bold text-text mb-4">
                Similar jobs
              </h2>
              <div className="h-80 rounded-card border border-border bg-surface p-4 flex items-center justify-center text-text-muted text-sm">
                Similar roles in {job.category.name} coming soon
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN: sticky apply card */}
          <div className="hidden lg:block">
            <div className="sticky top-8">
              <ApplyCard
                job={job}
                isClosed={isClosed}
                canApply={canApply}
                existingApplication={existingApplication}
                onApplyClick={() => setApplyOpen(true)}
              />
            </div>
          </div>

          {/* Mobile: apply card at bottom of right column flow */}
          <div className="lg:hidden mt-8">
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
              className="rounded-md p-2 text-text-muted hover:text-text hover:bg-muted transition-colors"
              aria-label="Close"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="rounded-lg border border-border/50 bg-muted/50 p-4 mb-2">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-text-muted shrink-0" />
                <div>
                  <p className="text-text font-semibold text-sm">Application</p>
                  <p className="text-text-muted text-xs">
                    Applying to {job.title} at{" "}
                    {employer?.company_name ?? "the company"}
                  </p>
                </div>
              </div>
            </div>

            {resumes.length === 0 ? (
              <div className="rounded-card border border-border bg-surface p-6 text-center">
                <p className="text-text-muted text-sm mb-4">
                  You haven't uploaded a resume yet.
                </p>
                <Button
                  asChild
                  className="w-full"
                  onClick={() => setApplyOpen(false)}
                >
                  <Link href="/dashboard/job-seeker/profile">
                    Upload a resume
                  </Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-6">
                <div>
                  <p className="text-text font-semibold text-sm mb-3">
                    Choose a resume
                  </p>
                  <div className="space-y-2">
                    {resumes.map((r) => (
                      <button
                        key={r.resume_id}
                        type="button"
                        onClick={() => setSelectedResume(r.resume_id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border text-left transition-colors ${
                          selectedResume === r.resume_id
                            ? "border-primary bg-primary/5"
                            : "border-border text-text hover:bg-muted"
                        }`}
                      >
                        <div className="w-8 h-8 rounded flex items-center justify-center shrink-0 text-primary">
                          <FileText className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-text font-medium text-sm truncate">
                            Resume
                          </p>
                          <p className="text-text-muted text-xs truncate">
                            Uploaded {formatDate(r.uploaded_at)}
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
                  <label className="block text-text font-semibold text-sm mb-2">
                    Cover letter
                  </label>
                  <Textarea
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Why are you a great fit for this role? What excites you about it?"
                    rows={5}
                    className="w-full"
                  />
                  <p className="text-text-muted text-xs mt-1">
                    {coverLetter.length} characters
                  </p>
                </div>

                {applyError && (
                  <div className="rounded-lg border border-danger/50 bg-danger/10 p-4 text-danger text-sm">
                    {applyError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={applying || !selectedResume}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {applying ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full border-2 border-primary-foreground border-t-primary-foreground/30 animate-spin" />
                      Submitting…
                    </span>
                  ) : (
                    <>
                      Submit application
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          <div className="p-4 border-t border-border/50 bg-surface/50">
            <p className="text-text-muted text-xs text-center">
              Already applied? Check your application status in{" "}
              <Link
                href="/dashboard/applications"
                className="text-primary hover:underline font-medium"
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
    ? ((
        {
          pending: "Pending",
          reviewed: "Reviewed",
          accepted: "Accepted",
          rejected: "Rejected",
        } as Record<string, string>
      )[existingApplication.status] ?? existingApplication.status)
    : null;

  return (
    <div className="rounded-card border border-border bg-surface shadow-soft p-6">
      <div className="space-y-5">
        <div className="space-y-3">
          <p className="text-text font-semibold text-sm uppercase tracking-wider mb-1">
            Salary
          </p>
          <p className="text-text text-lg font-bold">{job.salary_range || "Not specified"}</p>
        </div>

        <div className="space-y-3">
          <p className="text-text font-semibold text-sm uppercase tracking-wider mb-1">
            Type
          </p>
          <Badge
            variant={
              (
                {
                  "full-time": "default",
                  "part-time": "outline",
                  remote: "outline",
                  contract: "outline",
                  freelance: "outline",
                } as Record<string, "default" | "secondary" | "destructive" | "outline">
              )[job.job_type] ?? "default"
            }
            className="text-[11px]"
          >
            {jobTypeLabel}
          </Badge>
        </div>

        <div className="space-y-3">
          <p className="text-text font-semibold text-sm uppercase tracking-wider mb-1">
            Location
          </p>
          <p className="text-text-muted text-sm flex items-center gap-1.5">
            <MapPin className="w-3 h-3 text-text-muted" />
            {location}
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-text font-semibold text-sm uppercase tracking-wider mb-1">
            Deadline
          </p>
          <p className="text-text-muted text-sm">{expires}</p>
        </div>

        <div className="border-t border-border/50 pt-5">
          {isClosed ? (
            <Button variant="destructive" className="w-full" disabled>
              Applications closed
            </Button>
          ) : existingApplication ? (
            <Button variant="outline" className="w-full" disabled onClick={() => {}}>
              {statusLabel} · View status
            </Button>
          ) : canApply ? (
            <Button className="w-full" onClick={onApplyClick}>
              Apply now
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <div className="flex items-center justify-between">
              <span className="text-text-muted text-sm">
                Sign in to apply
              </span>
              <div className="flex gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg border border-border text-sm font-medium text-text hover:bg-muted transition-colors"
                >
                  Sign in
                </Link>
                <Button size="sm" asChild>
                  <Link href="/register">Get started</Link>
                </Button>
              </div>
            </div>
          )}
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
    <div className="flex flex-col items-center justify-center py-32 text-center">
      <div className="w-16 h-16 rounded-full bg-danger/10 flex items-center justify-center mb-4 text-danger">
        <Calendar className="w-8 h-8" />
      </div>
      <h3 className="text-text font-semibold text-lg mb-2">{title}</h3>
      <p className="text-text-muted text-sm max-w-xs mb-6">{description}</p>
      <Link
        href={onRetry.href}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-primary text-primary text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
      >
        {onRetry.label} <ArrowRight className="w-3 h-3" />
      </Link>
    </div>
  );
}
