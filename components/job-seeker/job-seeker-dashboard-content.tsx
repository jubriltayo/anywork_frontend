"use client";

import { useEffect, useCallback, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { JobSeekerService } from "@/lib/services/job-seeker";
import { JobService } from "@/lib/services/job";
import { ApplicationService } from "@/lib/services/application";
import type { Application, Job, JobSeeker } from "@/lib/types/api";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { JobCard } from "@/components/jobs/job-card";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AppShell } from "@/components/layout/app-shell";
import { formatRelativeTime } from "@/lib/utils";
import { useRouter } from "next/navigation";

type BadgeVariant =
  | "warning-subtle"
  | "info-subtle"
  | "success-subtle"
  | "danger-subtle";

const STATUS_CONFIG: Record<
  string,
  { label: string; variant: BadgeVariant }
> = {
  pending: { label: "Pending", variant: "warning-subtle" },
  reviewed: { label: "Reviewed", variant: "info-subtle" },
  accepted: { label: "Accepted", variant: "success-subtle" },
  rejected: { label: "Rejected", variant: "danger-subtle" },
};

function getJobTitle(app: Application): string {
  if (app.job_details?.title) return app.job_details.title;
  if (app.job && typeof app.job === "object") return app.job.title;
  return `Application #${app.application_id.slice(0, 8)}`;
}

function getJobMeta(app: Application): string {
  const parts: string[] = [];
  const job = app.job_details ?? (app.job && typeof app.job === "object" ? app.job : null);
  if (job?.category?.name) parts.push(job.category.name);
  if (job?.location?.city) parts.push(job.location.city);
  parts.push(`Applied ${formatRelativeTime(app.applied_at)}`);
  return parts.join(" · ");
}

function getJobId(app: Application): string | null {
  if (app.job_details?.job_id) return app.job_details.job_id;
  if (app.job && typeof app.job === "object") return app.job.job_id;
  if (typeof app.job === "string") return app.job;
  return null;
}

interface JobSeekerDashboardContentProps {
  initialProfile?: JobSeeker | null;
}

export function JobSeekerDashboardContent({
  initialProfile = null,
}: JobSeekerDashboardContentProps) {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "job_seeker") router.push("/dashboard");
  }, [user, router]);

  const [profile, setProfile] = useState<JobSeeker | null>(initialProfile);
  const [applications, setApplications] = useState<Application[]>([]);
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!requireAuth() || !user) return;
    setLoading(true);
    setError(null);
    try {
      const [apps, jobsRes, profileRes] = await Promise.all([
        ApplicationService.getAllApplications(),
        JobService.getJobs(1, {}),
        profile
          ? Promise.resolve(profile)
          : JobSeekerService.getProfile(user.user_id).catch(() => null),
      ]);
      setApplications(apps);
      setRecentJobs((jobsRes.results ?? []).slice(0, 3));
      if (profileRes) setProfile(profileRes);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  }, [requireAuth, user, profile]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const counts = {
    total: applications.length,
    pending: applications.filter((a: Application) => a.status === "pending").length,
    reviewed: applications.filter((a: Application) => a.status === "reviewed").length,
    accepted: applications.filter((a: Application) => a.status === "accepted").length,
  };

  const recent = [...applications]
    .sort(
      (a, b) =>
        new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime()
    )
    .slice(0, 5);
  const fullName = profile
    ? `${profile.first_name ?? ""} ${profile.last_name ?? ""}`.trim()
    : "";
  const displayName = fullName || user?.email?.split("@")[0] || "";
  const greetingName = profile?.first_name || user?.email?.split("@")[0];

  if (loading) {
    return (
      <AppShell role="job_seeker" displayName={displayName || undefined}>
        <div role="status" aria-live="polite" className="flex flex-col gap-32">
          <div className="flex flex-col gap-8">
            <Skeleton className="h-[38px] w-[280px] max-w-full" />
            <Skeleton className="h-[22px] w-[420px] max-w-full" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-16">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[112px] rounded-lg" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-24">
            <Skeleton className="lg:col-span-8 h-[300px] rounded-lg" />
            <Skeleton className="lg:col-span-4 h-[300px] rounded-lg" />
          </div>
          <span className="sr-only">Loading dashboard…</span>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell role="job_seeker" displayName={displayName || undefined}>
      <div className="flex flex-col gap-32">
        <div className="flex flex-col gap-16 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
              {greetingName ? `Welcome back, ${greetingName}` : "Welcome back"}
            </h1>
            <p className="mt-4 font-body text-body-md text-text-muted">
              Track your active applications and keep your profile ready for
              recruiters.
            </p>
          </div>
          <Button asChild className="w-full sm:w-auto shrink-0">
            <Link href="/jobs">
              <Icon name="search" size={18} />
              Browse open roles
            </Link>
          </Button>
        </div>

        {error ? (
          <ErrorState
            title="Unable to load your dashboard"
            description={error}
            onRetry={loadData}
            action={{ label: "Browse jobs", href: "/jobs" }}
          />
        ) : (
          <>
            <section aria-label="Application summary">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-16">
                <StatCard title="Total applied" value={counts.total} />
                <StatCard
                  title="Pending"
                  value={counts.pending}
                  valueClassName="text-warning"
                />
                <StatCard
                  title="Reviewed"
                  value={counts.reviewed}
                  valueClassName="text-info"
                />
                <StatCard
                  title="Accepted"
                  value={counts.accepted}
                  valueClassName="text-success"
                />
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-24 items-start">
              <section
                aria-labelledby="recent-applications-heading"
                className="lg:col-span-8 rounded-lg border border-border bg-surface shadow-sm"
              >
                <div className="flex items-center justify-between gap-16 border-b border-border px-24 py-16">
                  <h2
                    id="recent-applications-heading"
                    className="font-title text-title-lg text-text"
                  >
                    Recent applications
                  </h2>
                  <Link
                    href="/dashboard/applications"
                    className="inline-flex min-h-[44px] items-center font-label text-label-lg text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-control"
                  >
                    View all
                  </Link>
                </div>

                {recent.length === 0 ? (
                  <div className="p-24">
                    <EmptyState
                      title="No applications yet"
                      description="When you apply to a role, you can track its status here."
                      action={{ label: "Browse open roles", href: "/jobs" }}
                    />
                  </div>
                ) : (
                  <ul className="divide-y divide-border">
                    {recent.map((app) => {
                      const config =
                        STATUS_CONFIG[app.status] ?? STATUS_CONFIG.pending;
                      const jobId = getJobId(app);
                      const title = getJobTitle(app);
                      return (
                        <li
                          key={app.application_id}
                          className="flex flex-col gap-8 px-24 py-16 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="min-w-0">
                            {jobId ? (
                              <Link
                                href={`/jobs/${jobId}`}
                                className="font-title text-title-md text-text hover:text-primary transition-colors duration-150 ease-out line-clamp-2"
                              >
                                {title}
                              </Link>
                            ) : (
                              <p className="font-title text-title-md text-text line-clamp-2">
                                {title}
                              </p>
                            )}
                            <p className="mt-4 font-body text-body-md text-text-muted">
                              {getJobMeta(app)}
                            </p>
                          </div>
                          <Badge
                            variant={config.variant}
                            className="self-start sm:self-center"
                          >
                            {config.label}
                          </Badge>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              <aside className="lg:col-span-4 flex flex-col gap-16">
                <div className="rounded-lg border border-border bg-surface shadow-sm">
                  <div className="border-b border-border px-24 py-16">
                    <h2 className="font-title text-title-md text-text">
                      Quick links
                    </h2>
                  </div>
                  <nav aria-label="Dashboard shortcuts" className="flex flex-col gap-4 p-12">
                    {[
                      {
                        label: "Browse open roles",
                        href: "/jobs",
                        icon: "work",
                      },
                      {
                        label: "My applications",
                        href: "/dashboard/applications",
                        icon: "assignment",
                      },
                      {
                        label: "Edit profile",
                        href: "/dashboard/job-seeker/profile",
                        icon: "person",
                      },
                      {
                        label: "Upload a resume",
                        href: "/dashboard/job-seeker/profile",
                        icon: "description",
                      },
                    ].map(({ label, href, icon }) => (
                      <Link
                        key={label}
                        href={href}
                        className="group flex min-h-[44px] items-center gap-12 rounded-control px-12 py-8 font-body text-body-md text-text-muted hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out"
                      >
                        <Icon name={icon} size={18} />
                        <span className="flex-1">{label}</span>
                        <Icon
                          name="arrow_forward"
                          size={16}
                          className="opacity-0 transition-opacity duration-150 ease-out group-hover:opacity-100"
                        />
                      </Link>
                    ))}
                  </nav>
                </div>
              </aside>
            </div>

            <section aria-labelledby="latest-opportunities-heading" className="flex flex-col gap-16">
              <div className="flex items-end justify-between gap-16">
                <div>
                  <h2
                    id="latest-opportunities-heading"
                    className="font-title text-title-lg text-text"
                  >
                    Latest opportunities
                  </h2>
                  <p className="mt-4 font-body text-body-md text-text-muted">
                    Recently posted roles from hiring teams on Anywork.
                  </p>
                </div>
                <Link
                  href="/jobs"
                  className="hidden sm:inline-flex min-h-[44px] items-center gap-4 font-label text-label-lg text-primary hover:underline whitespace-nowrap"
                >
                  View all roles <Icon name="arrow_forward" size={18} />
                </Link>
              </div>
              {recentJobs.length === 0 ? (
                <EmptyState
                  title="No open roles right now"
                  description="New openings will appear here as soon as employers publish them."
                  action={{ label: "Browse jobs", href: "/jobs" }}
                />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16">
                  {recentJobs.map((job) => (
                    <JobCard key={job.job_id} job={job} />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}

export default JobSeekerDashboardContent;
