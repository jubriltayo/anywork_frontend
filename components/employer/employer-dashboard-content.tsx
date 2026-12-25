"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { EmployerService } from "@/lib/services/employer";
import { AnalyticsService } from "@/lib/services/analytics";
import { ApplicationService } from "@/lib/services/application";
import type { Analytics, Application, Employer, Job } from "@/lib/types/api";
import { getEmployerProfileCompletion } from "@/lib/profile-completeness";
import { ProfileOnboardingPrompt } from "@/components/profile/profile-onboarding-prompt";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";

function isJobClosed(job: Job): boolean {
  return (
    !job.is_active ||
    (Boolean(job.expires_at) && new Date(job.expires_at) < new Date())
  );
}

interface EmployerDashboardContentProps {
  initialProfile?: Employer | null;
}

export function EmployerDashboardContent({
  initialProfile = null,
}: EmployerDashboardContentProps) {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "employer") router.push("/dashboard");
  }, [user, router]);

  const [profile, setProfile] = useState<Employer | null>(initialProfile);
  const [analytics, setAnalytics] = useState<Analytics[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    if (!requireAuth() || !user) return;
    setLoading(true);
    setError(null);
    try {
      const [profileRes, analyticsData, jobsRes, applicationsData] =
        await Promise.all([
          profile
            ? Promise.resolve(profile)
            : EmployerService.getProfile(user.user_id),
          AnalyticsService.getAllAnalytics(),
          EmployerService.getJobs(),
          ApplicationService.getAllApplications().catch(() => []),
        ]);
      if (profileRes) setProfile(profileRes);
      setAnalytics(analyticsData);
      setJobs(jobsRes ?? []);
      setApplications(applicationsData);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load your dashboard"
      );
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requireAuth, user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const displayName =
    profile?.company_name || user?.email?.split("@")[0] || "Employer";

  const totalViews = analytics.reduce((sum, a) => sum + a.views, 0);
  const totalApplications = analytics.reduce(
    (sum, a) => sum + a.applications,
    0
  );
  const activeJobs = jobs.filter((j) => !isJobClosed(j));
  const profileCompletion = getEmployerProfileCompletion(profile);
  const applyRate =
    totalViews > 0 ? ((totalApplications / totalViews) * 100).toFixed(1) : "0.0";

  const recentApplicants = [...applications]
    .sort(
      (a, b) =>
        new Date(b.applied_at).getTime() - new Date(a.applied_at).getTime()
    )
    .slice(0, 5);

  const recentAnalytics = Array.from(
    analytics
      .reduce((byDate, item) => {
        const key = item.date;
        const existing = byDate.get(key) ?? {
          date: key,
          views: 0,
          applications: 0,
        };
        existing.views += item.views;
        existing.applications += item.applications;
        byDate.set(key, existing);
        return byDate;
      }, new Map<string, { date: string; views: number; applications: number }>())
      .values()
  )
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  if (loading) {
    return (
      <AppShell displayName={displayName}>
        <div role="status" aria-live="polite" className="flex flex-col gap-32">
          <div className="flex flex-col gap-8">
            <Skeleton className="h-[38px] w-[280px] max-w-full" />
            <Skeleton className="h-[22px] w-[420px] max-w-full" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-16">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[116px] rounded-lg" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-24">
            <Skeleton className="lg:col-span-7 h-[320px] rounded-lg" />
            <Skeleton className="lg:col-span-5 h-[320px] rounded-lg" />
          </div>
          <span className="sr-only">Loading your dashboard…</span>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell displayName={displayName}>
      <div className="flex flex-col gap-32">
        <div className="flex flex-col gap-16 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
              Hiring dashboard
            </h1>
            <p className="font-body text-body-md text-text-muted">
              Review active roles and track how candidates are engaging with{" "}
              {displayName}.
            </p>
          </div>
          <Button asChild className="w-full sm:w-auto shrink-0">
            <Link href="/dashboard/jobs/new">
              <Icon name="add" size={18} />
              Post a job
            </Link>
          </Button>
        </div>

        {!error && !profileCompletion.isComplete && (
          <ProfileOnboardingPrompt
            role="employer"
            completion={profileCompletion}
          />
        )}

        {error ? (
          <ErrorState
            title="Unable to load your dashboard"
            description={error}
            onRetry={loadDashboardData}
            action={{ label: "Manage jobs", href: "/dashboard/jobs" }}
          />
        ) : (
          <>
            <section aria-label="Hiring summary">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-16">
                <StatCard
                  title="Active jobs"
                  value={activeJobs.length}
                  icon={<Icon name="work" size={20} />}
                />
                <StatCard
                  title="Job views"
                  value={totalViews.toLocaleString()}
                  icon={<Icon name="visibility" size={20} />}
                />
                <StatCard
                  title="Applications"
                  value={totalApplications.toLocaleString()}
                  icon={<Icon name="people" size={20} />}
                />
                <StatCard
                  title="Apply rate"
                  value={`${applyRate}%`}
                  subtitle="Applications per view"
                  icon={<Icon name="trending_up" size={20} />}
                />
              </div>
            </section>

            <section
              aria-labelledby="recent-applicants-heading"
              className="rounded-lg border border-border bg-surface shadow-sm overflow-hidden"
            >
              <div className="flex items-center justify-between gap-12 border-b border-border px-24 py-16">
                <h2
                  id="recent-applicants-heading"
                  className="font-title text-title-md text-text"
                >
                  Recent applicants
                </h2>
                <Link
                  href="/dashboard/applications"
                  className="inline-flex min-h-[44px] items-center gap-4 font-label text-label-md text-primary hover:underline"
                >
                  View all <Icon name="arrow_forward" size={14} />
                </Link>
              </div>
              {recentApplicants.length === 0 ? (
                <p className="p-24 font-body text-body-md text-text-muted">
                  No applications yet. Candidates will appear here once they apply.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {recentApplicants.map((app) => {
                    const jobTitle =
                      jobs.find((job) => job.job_id === app.job)?.title ??
                      "Job listing";
                    return (
                      <li key={app.application_id} className="px-24 py-12">
                        <div className="flex items-start justify-between gap-8">
                          <div className="min-w-0">
                            <p className="font-title text-title-md text-text truncate">
                              {app.job_seeker_details?.full_name || "Applicant"}
                            </p>
                            <p className="font-body text-body-sm text-text-muted truncate">
                              {jobTitle}
                            </p>
                          </div>
                          <Badge variant="secondary" className="shrink-0">
                            {app.status}
                          </Badge>
                        </div>
                        <p className="mt-4 font-body text-body-xs text-text-muted">
                          Applied {formatDate(app.applied_at)}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-24 items-start">
              <section
                aria-labelledby="employer-jobs-heading"
                className="lg:col-span-7 rounded-lg border border-border bg-surface shadow-sm overflow-hidden"
              >
                <div className="flex items-center justify-between gap-16 border-b border-border px-24 py-16">
                  <h2
                    id="employer-jobs-heading"
                    className="font-title text-title-lg text-text"
                  >
                    Your job listings
                  </h2>
                  <Link
                    href="/dashboard/jobs"
                    className="inline-flex min-h-[44px] items-center gap-4 rounded-control font-label text-label-lg text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    View all <Icon name="arrow_forward" size={16} />
                  </Link>
                </div>

                {jobs.length === 0 ? (
                  <div className="p-24">
                    <EmptyState
                      title="No jobs posted yet"
                      description="Post your first role to start receiving applications."
                      action={{
                        label: "Post a job",
                        href: "/dashboard/jobs/new",
                      }}
                    />
                  </div>
                ) : (
                  <ul className="divide-y divide-border">
                    {jobs.slice(0, 5).map((job) => {
                      const closed = isJobClosed(job);
                      return (
                        <li key={job.job_id}>
                          <div className="flex flex-col gap-8 px-24 py-16 sm:flex-row sm:items-center sm:justify-between">
                            <div className="min-w-0">
                              <p className="font-title text-title-md text-text truncate">
                                <Link
                                  href={`/dashboard/jobs/${job.job_id}`}
                                  className="hover:text-primary transition-colors duration-150 ease-out"
                                >
                                  {job.title}
                                </Link>
                              </p>
                              <p className="mt-2 font-body text-body-sm text-text-muted">
                                {job.location?.city ?? "Location not listed"} ·{" "}
                                {job.expires_at
                                  ? `Closes ${formatDate(job.expires_at)}`
                                  : "No closing date"}
                              </p>
                            </div>
                            <div className="flex items-center gap-8 shrink-0">
                              <Badge
                                variant={
                                  closed ? "subtle" : "success-subtle"
                                }
                              >
                                {closed ? "Closed" : "Active"}
                              </Badge>
                              <Link
                                href={`/jobs/${job.job_id}`}
                                aria-label={`View public listing for ${job.title}`}
                                className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-control text-text-muted hover:bg-surface-subtle hover:text-primary transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                              >
                                <Icon name="open_in_new" size={18} />
                              </Link>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              <aside className="lg:col-span-5 flex flex-col gap-24">
                <section className="rounded-lg border border-border bg-surface shadow-sm overflow-hidden">
                  <div className="border-b border-border px-24 py-16">
                    <h2 className="font-title text-title-md text-text">
                      Quick actions
                    </h2>
                  </div>
                  <nav
                    aria-label="Employer shortcuts"
                    className="flex flex-col gap-4 p-12"
                  >
                    {[
                      {
                        label: "Review applications",
                        href: "/dashboard/applications",
                        icon: "people",
                      },
                      {
                        label: "View analytics",
                        href: "/dashboard/analytics",
                        icon: "bar_chart",
                      },
                      {
                        label: "Edit company profile",
                        href: "/dashboard/profile",
                        icon: "business",
                      },
                      {
                        label: "Post a new role",
                        href: "/dashboard/jobs/new",
                        icon: "add",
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
                          className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 ease-out"
                        />
                      </Link>
                    ))}
                  </nav>
                </section>

                <section className="rounded-lg border border-border bg-surface p-24 shadow-sm">
                  <div className="flex items-center gap-12 mb-16">
                    <span className="flex h-[40px] w-[40px] items-center justify-center rounded-control bg-primary-subtle text-on-primary-subtle">
                      <Icon name="business" size={20} />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-title text-title-md text-text truncate">
                        {profile?.company_name || "Your company"}
                      </h2>
                      <p className="font-body text-body-xs text-text-muted">
                        Company profile
                      </p>
                    </div>
                  </div>

                  {profile?.company_description && (
                    <p className="mb-16 font-body text-body-sm text-text-muted line-clamp-3">
                      {profile.company_description}
                    </p>
                  )}

                  {profile?.website ? (
                    <a
                      href={profile.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-8 font-label text-label-lg text-primary hover:underline break-all"
                    >
                      <Icon name="open_in_new" size={16} />
                      {profile.website.replace(/^https?:\/\//, "")}
                    </a>
                  ) : !profileCompletion.isComplete ? (
                    <Link
                      href="/dashboard/profile"
                      className="inline-flex items-center gap-8 font-label text-label-lg text-primary hover:underline"
                    >
                      Complete your company profile
                      <Icon name="arrow_forward" size={16} />
                    </Link>
                  ) : null}
                </section>
              </aside>
            </div>

            <section
              aria-labelledby="recent-performance-heading"
              className="rounded-lg border border-border bg-surface shadow-sm overflow-hidden"
            >
              <div className="flex items-center justify-between gap-16 border-b border-border px-24 py-16">
                <h2
                  id="recent-performance-heading"
                  className="font-title text-title-lg text-text"
                >
                  Recent performance
                </h2>
                <Link
                  href="/dashboard/analytics"
                  className="inline-flex min-h-[44px] items-center gap-4 rounded-control font-label text-label-lg text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  Full report <Icon name="arrow_forward" size={16} />
                </Link>
              </div>

              {recentAnalytics.length === 0 ? (
                <div className="p-24">
                  <EmptyState
                    title="No analytics recorded yet"
                    description="Daily view and application counts will appear here once candidates start engaging with your roles."
                    action={{
                      label: "Manage job listings",
                      href: "/dashboard/jobs",
                    }}
                  />
                </div>
              ) : (
                <>
                  <div className="hidden overflow-x-auto sm:block">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-border bg-surface-subtle/60">
                          {["Date", "Views", "Applications", "Apply rate"].map(
                            (heading) => (
                              <th
                                key={heading}
                                scope="col"
                                className="whitespace-nowrap px-24 py-12 font-label text-label-md uppercase tracking-wide text-text-muted"
                              >
                                {heading}
                              </th>
                            )
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {recentAnalytics.map((item) => {
                          const rate =
                            item.views > 0
                              ? ((item.applications / item.views) * 100).toFixed(1)
                              : "0.0";
                          return (
                            <tr
                              key={item.date}
                              className="transition-colors duration-150 ease-out hover:bg-surface-subtle/50"
                            >
                              <td className="whitespace-nowrap px-24 py-16 font-body text-body-md text-text-muted">
                                {formatDate(item.date)}
                              </td>
                              <td className="px-24 py-16 font-mono text-mono-sm text-text tabular-nums">
                                {item.views.toLocaleString()}
                              </td>
                              <td className="px-24 py-16 font-mono text-mono-sm text-text tabular-nums">
                                {item.applications.toLocaleString()}
                              </td>
                              <td className="px-24 py-16 font-mono text-mono-sm text-text-muted tabular-nums">
                                {rate}%
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <ul className="divide-y divide-border sm:hidden">
                    {recentAnalytics.map((item) => {
                      const rate =
                        item.views > 0
                          ? ((item.applications / item.views) * 100).toFixed(1)
                          : "0.0";
                      return (
                        <li key={item.date} className="px-16 py-12">
                          <p className="font-body text-body-md text-text">
                            {formatDate(item.date)}
                          </p>
                          <dl className="mt-8 grid grid-cols-3 gap-8">
                            <div>
                              <dt className="font-label text-label-md text-text-muted">
                                Views
                              </dt>
                              <dd className="font-mono text-mono-sm text-text tabular-nums">
                                {item.views.toLocaleString()}
                              </dd>
                            </div>
                            <div>
                              <dt className="font-label text-label-md text-text-muted">
                                Applications
                              </dt>
                              <dd className="font-mono text-mono-sm text-text tabular-nums">
                                {item.applications.toLocaleString()}
                              </dd>
                            </div>
                            <div>
                              <dt className="font-label text-label-md text-text-muted">
                                Apply rate
                              </dt>
                              <dd className="font-mono text-mono-sm text-text-muted tabular-nums">
                                {rate}%
                              </dd>
                            </div>
                          </dl>
                        </li>
                      );
                    })}
                  </ul>
                </>
              )}
            </section>
          </>
        )}
      </div>
    </AppShell>
  );
}

export default EmployerDashboardContent;
