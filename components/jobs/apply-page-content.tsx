"use client";

import type React from "react";
import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useAuth } from "@/lib/hooks/use-auth";
import { useNotifications } from "@/lib/contexts/notification-context";
import { JobSeekerService } from "@/lib/services/job-seeker";
import { JobService } from "@/lib/services/job";
import type { Job, JobSeeker, Resume, Skill } from "@/lib/types/api";
import { getJobSeekerProfileCompletion } from "@/lib/profile-completeness";
import { ProfileOnboardingPrompt } from "@/components/profile/profile-onboarding-prompt";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "@/components/ui/error-state";
import { Icon } from "@/components/ui/icon";
import { formatDate, formatDateTime } from "@/lib/utils";
import { formatSalary } from "@/lib/utils/job";
import { cn } from "@/lib/utils";

const JOB_TYPE_LABELS: Record<string, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  remote: "Remote",
};

export function ApplyPageContent() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;
  const { user, isAuthenticated, isLoading } = useAuth();
  const { refreshNotifications } = useNotifications();

  const [job, setJob] = useState<Job | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [profile, setProfile] = useState<JobSeeker | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedResume, setSelectedResume] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setLoadError(null);
    try {
      const [jobRes, resumesData, profileRes, skillsRes] = await Promise.all([
        JobService.getJobById(jobId),
        JobSeekerService.getAllResumes(),
        JobSeekerService.getProfile(user.user_id),
        JobSeekerService.getAllSkills(),
      ]);
      setJob(jobRes);
      setResumes(resumesData);
      setProfile(profileRes);
      setSkills(skillsRes);
      if (resumesData.length > 0) {
        setSelectedResume(resumesData[0].resume_id);
      }
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Failed to load application data"
      );
    } finally {
      setLoading(false);
    }
  }, [jobId, user]);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      router.push(`/login?callback=${encodeURIComponent(`/jobs/${jobId}/apply`)}`);
      return;
    }
    loadData();
  }, [isLoading, isAuthenticated, user, router, loadData, jobId]);

  const profileCompletion = getJobSeekerProfileCompletion(
    profile,
    resumes,
    skills
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileCompletion.isComplete) {
      setError("Complete your profile before sending your application.");
      return;
    }
    if (!selectedResume) {
      setError("Select a resume before sending your application.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      if (!user) throw new Error("User not found");
      await JobSeekerService.createApplication({
        job_seeker: user.user_id,
        job: jobId,
        resume: selectedResume,
        cover_letter: coverLetter,
      });
      void refreshNotifications();
      setSuccess(true);
      setTimeout(() => router.push("/dashboard/applications"), 2500);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit application"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="bg-bg min-h-screen flex-1">
          <div className="max-w-[1024px] mx-auto px-16 lg:px-24 py-32">
            <div className="h-16 w-40 rounded bg-surface-subtle animate-pulse mb-24" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-24 items-start">
              <div className="lg:col-span-8 flex flex-col gap-16">
                <div className="h-[56px] w-2/3 rounded bg-surface-subtle animate-pulse" />
                <div className="h-[360px] rounded-card border border-border bg-surface animate-pulse" />
              </div>
              <div className="lg:col-span-4 h-[220px] rounded-card border border-border bg-surface animate-pulse" />
            </div>
            <p className="sr-only" role="status">
              Loading application form…
            </p>
          </div>
        </main>
      </>
    );
  }

  if (!job) {
    return (
      <>
        <Navbar />
        <main className="bg-bg min-h-screen flex-1">
          <div className="max-w-2xl mx-auto px-16 py-48">
            <ErrorState
              title="We couldn't load this job"
              description={
                loadError ||
                "The job posting could not be found. It may have been removed."
              }
              action={{ label: "Browse all jobs", href: "/jobs" }}
            />
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const jobTypeLabel = JOB_TYPE_LABELS[job.job_type] ?? job.job_type;
  const location = [job.location?.city, job.location?.state]
    .filter(Boolean)
    .join(", ");
  const isClosed =
    !job.is_active ||
    Boolean(job.expires_at && new Date(job.expires_at) < new Date());

  if (success) {
    return (
      <>
        <Navbar />
        <main className="bg-bg min-h-screen flex-1 flex items-center justify-center px-16 py-48">
          <div className="max-w-md w-full bg-surface border border-border rounded-card p-32 text-center flex flex-col items-center gap-16 shadow-sm">
            <div className="w-56 h-56 rounded-full bg-success-subtle text-on-success-subtle flex items-center justify-center">
              <Icon name="check_circle" size={28} />
            </div>
            <div className="flex flex-col gap-8">
              <h1 className="font-headline text-headline-sm text-text">
                Application sent
              </h1>
              <p className="font-body text-body-md text-text-muted">
                Your application for{" "}
                <span className="text-text font-semibold">{job.title}</span> has
                been sent. We&apos;ll notify you when the employer responds.
              </p>
            </div>
            <p className="font-label text-label-sm text-text-muted" role="status">
              Redirecting to your applications…
            </p>
            <Button asChild variant="secondary">
              <Link href="/dashboard/applications">
                View my applications
                <Icon name="arrow_forward" size={18} />
              </Link>
            </Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (isClosed) {
    return (
      <>
        <Navbar />
        <main className="bg-bg min-h-screen flex-1 flex items-center justify-center px-16 py-48">
          <div className="max-w-md w-full bg-surface border border-border rounded-card p-32 text-center flex flex-col items-center gap-16 shadow-sm">
            <div className="w-56 h-56 rounded-full bg-danger-subtle text-on-danger-subtle flex items-center justify-center">
              <Icon name="event_busy" size={28} />
            </div>
            <div className="flex flex-col items-center gap-8">
              <Badge variant="danger-subtle">Applications closed</Badge>
              <h1 className="font-headline text-headline-sm text-text">
                This role is no longer accepting applications
              </h1>
              <p className="font-body text-body-md text-text-muted">
                Applications for{" "}
                <span className="font-semibold text-text">{job.title}</span>{" "}
                are closed. Explore other open roles to find your next match.
              </p>
            </div>
            <div className="flex w-full flex-col sm:flex-row gap-8">
              <Button asChild variant="secondary" className="flex-1">
                <Link href={`/jobs/${jobId}`}>View job</Link>
              </Button>
              <Button asChild className="flex-1">
                <Link href="/jobs">Find jobs</Link>
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!profileCompletion.isComplete) {
    return (
      <>
        <Navbar />
        <main className="bg-bg min-h-screen flex-1">
          <div className="max-w-[1024px] mx-auto px-16 lg:px-24 py-32">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-8 text-text-muted mb-24"
            >
              <Link
                href={`/jobs/${jobId}`}
                className="inline-flex items-center gap-4 font-label text-label-md hover:text-primary transition-colors duration-150 ease-out"
              >
                <Icon name="arrow_back" size={16} />
                Back to job
              </Link>
            </nav>
            <div className="max-w-3xl mx-auto flex flex-col gap-24">
              <ProfileOnboardingPrompt
                role="job_seeker"
                completion={profileCompletion}
                title="Complete your profile to apply"
                description={`Before applying to ${job.title}, finish setting up your profile so employers know who you are and which resume to review.`}
                actionLabel="Complete profile"
              />
              <div>
                <Button asChild variant="secondary">
                  <Link href={`/jobs/${jobId}`}>
                    <Icon name="arrow_back" size={16} />
                    Back to job
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="bg-bg min-h-screen flex-1">
        <div className="max-w-[1024px] mx-auto px-16 lg:px-24 py-32">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-8 text-text-muted mb-24"
          >
            <Link
              href={`/jobs/${jobId}`}
              className="inline-flex items-center gap-4 font-label text-label-md hover:text-primary transition-colors duration-150 ease-out"
            >
              <Icon name="arrow_back" size={16} />
              Back to job
            </Link>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-24 items-start">
            <div className="lg:col-span-8 flex flex-col gap-24">
              <div className="flex flex-col gap-8">
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-md text-text">
                  Complete your application
                </h1>
                <p className="font-body text-body-md text-text-muted">
                  Choose a resume and tell the employer why you&apos;re a great
                  fit.
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="bg-surface border border-border rounded-card p-24 shadow-sm flex flex-col gap-24"
              >
                {/* Resume selection */}
                <fieldset className="flex flex-col gap-8">
                  <legend className="font-label text-label-lg text-text mb-4">
                    Select resume
                  </legend>

                  {resumes.length === 0 ? (
                    <div className="rounded-card border border-dashed border-border bg-surface-subtle p-24 text-center flex flex-col items-center gap-12">
                      <Icon
                        name="upload_file"
                        size={28}
                        className="text-text-muted"
                      />
                      <div className="flex flex-col gap-4">
                        <p className="font-title text-title-md text-text">
                          No resumes uploaded yet
                        </p>
                        <p className="font-body text-body-md text-text-muted">
                          Upload a resume to send this application.
                        </p>
                      </div>
                      <Button asChild variant="secondary">
                        <Link href="/dashboard/profile">
                          Upload a resume
                        </Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-8">
                      {resumes.map((resume) => {
                        const checked = selectedResume === resume.resume_id;
                        const resumeName = resume.original_name?.trim();
                        const resumeLabel =
                          resumeName ||
                          `Resume, uploaded ${formatDateTime(resume.uploaded_at)}`;
                        return (
                          <label
                            key={resume.resume_id}
                            className={cn(
                              "flex items-center gap-12 min-h-[44px] px-16 py-12 rounded-control border cursor-pointer transition-colors duration-150 ease-out focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 focus-within:ring-offset-surface",
                              checked
                                ? "border-primary bg-primary-subtle"
                                : "border-border bg-surface hover:border-primary"
                            )}
                          >
                            <input
                              type="radio"
                              name="selected-resume"
                              value={resume.resume_id}
                              checked={checked}
                              onChange={() => setSelectedResume(resume.resume_id)}
                              className="sr-only"
                            />
                            <Icon
                              name="description"
                              size={20}
                              className={cn(
                                "shrink-0",
                                checked
                                  ? "text-on-primary-subtle"
                                  : "text-text-muted"
                              )}
                            />
                            <span className="flex min-w-0 flex-1 flex-col">
                              <span
                                className="font-label text-label-lg text-text truncate"
                                title={resumeLabel}
                              >
                                {resumeLabel}
                              </span>
                            </span>
                            {checked && (
                              <Icon
                                name="check_circle"
                                size={20}
                                className="text-on-primary-subtle shrink-0"
                              />
                            )}
                          </label>
                        );
                      })}
                    </div>
                  )}
                </fieldset>

                {/* Cover letter */}
                <div className="flex flex-col gap-8 pt-16 border-t border-border">
                  <label
                    htmlFor="apply-cover-letter"
                    className="font-label text-label-lg text-text"
                  >
                    Cover letter
                  </label>
                  <Textarea
                    id="apply-cover-letter"
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Share why you're a strong fit for this role."
                    rows={7}
                    required
                    className="w-full"
                  />
                  <p className="font-body text-body-xs text-text-muted tabular-nums">
                    {coverLetter.length} characters
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-8 rounded-control border border-danger/30 bg-danger-subtle p-12 font-body text-body-md text-on-danger-subtle"
                  >
                    <Icon name="error" size={20} className="shrink-0 mt-1" />
                    <span>{error}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={submitting || resumes.length === 0}
                  className="w-full"
                >
                  {submitting ? (
                    <>
                      <span
                        aria-hidden="true"
                        className="w-[16px] h-[16px] rounded-full border-2 border-primary-foreground border-t-transparent animate-spin"
                      />
                      Sending application…
                    </>
                  ) : (
                    <>
                      Send application
                      <Icon name="arrow_forward" size={18} />
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* Job context */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-surface border border-border rounded-card p-24 shadow-sm flex flex-col gap-16">
              <span className="font-label text-label-md text-text-muted">
                Applying for
              </span>
              <div className="flex items-start gap-12">
                <div
                  aria-hidden="true"
                  className="w-[44px] h-[44px] rounded-control bg-primary-subtle text-on-primary-subtle flex items-center justify-center font-headline text-title-md shrink-0"
                >
                  {(job.title[0] || "?").toUpperCase()}
                </div>
                <div className="min-w-0 flex flex-col gap-4">
                  <h2 className="font-title text-title-md text-text">
                    {job.title}
                  </h2>
                  <p className="font-body text-body-sm text-text-muted">
                    {[location, job.category?.name]
                      .filter(Boolean)
                      .join(" · ") || "Location not listed"}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-8 pt-16 border-t border-border">
                <Badge variant="primary-subtle">{jobTypeLabel}</Badge>
                {job.category?.name && (
                  <Badge variant="subtle">{job.category.name}</Badge>
                )}
              </div>
              <div className="flex items-center justify-between gap-16 pt-16 border-t border-border">
                <span className="font-label text-label-md text-text-muted">
                  Compensation
                </span>
                <span className="font-mono text-mono-sm text-text tabular-nums text-right">
                  {formatSalary(job)}
                </span>
              </div>
              <p className="font-label text-label-sm text-text-muted">
                Posted {formatDate(job.posted_at)}
              </p>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

export default ApplyPageContent;
