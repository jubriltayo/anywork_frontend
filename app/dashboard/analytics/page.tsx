"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { AnalyticsService } from "@/lib/services/analytics";
import { EmployerService } from "@/lib/services/employer";
import type { Analytics, Job } from "@/lib/types/api";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import { RoleGuard } from "@/components/auth/role-guard";

function AnalyticsContent() {
  const { requireAuth } = useAuth();
  const [analytics, setAnalytics] = useState<Analytics[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    if (!requireAuth()) return;
    setLoading(true);
    setError(null);
    try {
      const [res, jobsRes] = await Promise.all([
        AnalyticsService.getAnalytics(),
        EmployerService.getJobs(),
      ]);
      setAnalytics(res.results ?? []);
      setJobs(jobsRes ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load analytics"
      );
    } finally {
      setLoading(false);
    }
  }, [requireAuth]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const totals = useMemo(() => {
    const views = analytics.reduce((sum, a) => sum + a.views, 0);
    const applications = analytics.reduce(
      (sum, a) => sum + a.applications,
      0
    );
    const jobs = new Set(analytics.map((a) => a.job)).size;
    const rate =
      views > 0 ? ((applications / views) * 100).toFixed(1) : "0.0";
    return { views, applications, jobs, rate };
  }, [analytics]);

  const sorted = useMemo(
    () =>
      [...analytics].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [analytics]
  );

  return (
    <AppShell>
      <div className="flex flex-col gap-32">
        <div className="flex flex-col gap-4">
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
            Analytics
          </h1>
          <p className="font-body text-body-md text-text-muted">
            Daily job views and applications recorded for your listings.
          </p>
        </div>

        {loading ? (
          <div role="status" aria-live="polite" className="flex flex-col gap-24">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-16">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-[116px] rounded-lg" />
              ))}
            </div>
            <Skeleton className="h-[320px] rounded-lg" />
            <span className="sr-only">Loading analytics…</span>
          </div>
        ) : error ? (
          <ErrorState
            title="Unable to load analytics"
            description={error}
            onRetry={loadAnalytics}
            action={{ label: "Back to dashboard", href: "/dashboard" }}
          />
        ) : (
          <>
            <section aria-label="Key metrics">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-16">
                <StatCard
                  title="Job views"
                  value={totals.views.toLocaleString()}
                  icon={<Icon name="visibility" size={20} />}
                />
                <StatCard
                  title="Applications"
                  value={totals.applications.toLocaleString()}
                  icon={<Icon name="assignment" size={20} />}
                />
                <StatCard
                  title="Apply rate"
                  value={`${totals.rate}%`}
                  subtitle="Applications per view"
                  icon={<Icon name="trending_up" size={20} />}
                />
                <StatCard
                  title="Roles tracked"
                  value={totals.jobs}
                  icon={<Icon name="work" size={20} />}
                />
              </div>
            </section>

            <section
              aria-labelledby="daily-breakdown-heading"
              className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm"
            >
              <div className="flex items-center gap-12 border-b border-border px-24 py-16">
                <Icon name="bar_chart" size={20} className="text-text-muted" />
                <h2
                  id="daily-breakdown-heading"
                  className="font-title text-title-lg text-text"
                >
                  Daily breakdown
                </h2>
              </div>

              {sorted.length === 0 ? (
                <div className="p-24">
                  <EmptyState
                    icon={<Icon name="bar_chart" size={24} />}
                    title="No analytics data yet"
                    description="Daily view and application counts will appear here once candidates start viewing your listings."
                    action={{
                      label: "Manage job listings",
                      href: "/dashboard/jobs",
                    }}
                  />
                </div>
              ) : (
                <>
                  <div className="hidden overflow-x-auto lg:block">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="border-b border-border bg-surface-subtle/60">
                          {[
                            "Date",
                            "Role",
                            "Views",
                            "Applications",
                            "Apply rate",
                          ].map((heading) => (
                            <th
                              key={heading}
                              scope="col"
                              className="whitespace-nowrap px-24 py-12 font-label text-label-md uppercase tracking-wide text-text-muted"
                            >
                              {heading}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {sorted.map((item) => {
                          const rate =
                            item.views > 0
                              ? (
                                  (item.applications / item.views) *
                                  100
                                ).toFixed(1)
                              : "0.0";
                          return (
                            <tr
                              key={item.analytics_id}
                              className="transition-colors duration-150 ease-out hover:bg-surface-subtle/50"
                            >
                              <td className="whitespace-nowrap px-24 py-16 font-body text-body-md text-text-muted">
                                {formatDate(item.date)}
                              </td>
                              <td className="whitespace-nowrap px-24 py-16 font-title text-title-md text-text">
                                {jobs.find((job) => job.job_id === item.job)
                                  ?.title ?? `#${item.job.slice(0, 8)}`}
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

                  <ul className="divide-y divide-border lg:hidden">
                    {sorted.map((item) => {
                      const rate =
                        item.views > 0
                          ? ((item.applications / item.views) * 100).toFixed(1)
                          : "0.0";
                      return (
                        <li key={item.analytics_id} className="px-16 py-12">
                          <div className="flex items-start justify-between gap-12">
                            <h3 className="min-w-0 break-words font-title text-title-md text-text">
                              {jobs.find((job) => job.job_id === item.job)
                                ?.title ?? `#${item.job.slice(0, 8)}`}
                            </h3>
                            <span className="shrink-0 whitespace-nowrap font-body text-body-xs text-text-muted">
                              {formatDate(item.date)}
                            </span>
                          </div>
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

export default function AnalyticsPage() {
  return (
    <RoleGuard allowedRoles={["employer"]}>
      <AnalyticsContent />
    </RoleGuard>
  );
}
