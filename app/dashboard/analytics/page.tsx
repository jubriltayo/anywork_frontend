"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { AnalyticsService } from "@/lib/services/analytics";
import { EmployerService } from "@/lib/services/employer";
import type { Analytics, Job } from "@/lib/types/api";
import { AppShell } from "@/components/layout/app-shell";
import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/select";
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
  const [dateRange, setDateRange] = useState<"7d" | "30d" | "90d" | "all">(
    "all"
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    if (!requireAuth()) return;
    setLoading(true);
    setError(null);
    try {
      const [data, jobsRes] = await Promise.all([
        AnalyticsService.getAllAnalytics(),
        EmployerService.getJobs(),
      ]);
      setAnalytics(data ?? []);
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

  const rangeDays =
    dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : dateRange === "90d" ? 90 : null;

  const filteredAnalytics = useMemo(() => {
    if (!rangeDays) return analytics;
    const cutoff = Date.now() - rangeDays * 24 * 60 * 60 * 1000;
    return analytics.filter(
      (item) => new Date(item.date).getTime() >= cutoff
    );
  }, [analytics, rangeDays]);

  const totals = useMemo(() => {
    const views = filteredAnalytics.reduce((sum, a) => sum + a.views, 0);
    const applications = filteredAnalytics.reduce(
      (sum, a) => sum + a.applications,
      0
    );
    const jobCount = new Set(filteredAnalytics.map((a) => a.job)).size;
    const rate =
      views > 0 ? ((applications / views) * 100).toFixed(1) : "0.0";
    return { views, applications, jobs: jobCount, rate };
  }, [filteredAnalytics]);

  const sorted = useMemo(
    () =>
      [...filteredAnalytics].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [filteredAnalytics]
  );

  const dailyChart = useMemo(
    () =>
      Array.from(
        filteredAnalytics
          .reduce((byDate, item) => {
            const existing = byDate.get(item.date) ?? {
              date: item.date,
              views: 0,
              applications: 0,
            };
            existing.views += item.views;
            existing.applications += item.applications;
            byDate.set(item.date, existing);
            return byDate;
          }, new Map<string, { date: string; views: number; applications: number }>())
          .values()
      )
        .sort(
          (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
        )
        .slice(-30),
    [filteredAnalytics]
  );
  const chartMax = Math.max(
    1,
    ...dailyChart.map((item) => Math.max(item.views, item.applications))
  );

  const perJob = useMemo(() => {
    const grouped = new Map<
      string,
      { job: string; views: number; applications: number }
    >();
    for (const item of filteredAnalytics) {
      const existing = grouped.get(item.job) ?? {
        job: item.job,
        views: 0,
        applications: 0,
      };
      existing.views += item.views;
      existing.applications += item.applications;
      grouped.set(item.job, existing);
    }
    return Array.from(grouped.values()).sort(
      (a, b) => b.views - a.views || b.applications - a.applications
    );
  }, [filteredAnalytics]);

  return (
    <AppShell>
      <div className="flex flex-col gap-32">
        <div className="flex flex-col gap-16 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-4">
            <h1 className="font-headline text-headline-lg-mobile lg:text-headline-md text-text">
              Analytics
            </h1>
            <p className="font-body text-body-md text-text-muted">
              Daily job views and applications recorded for your listings.
            </p>
          </div>
          <div className="flex items-center gap-8">
            <label
              htmlFor="analytics-date-range"
              className="font-label text-label-md text-text-muted whitespace-nowrap"
            >
              Date range
            </label>
            <Select
              id="analytics-date-range"
              value={dateRange}
              onChange={(e) =>
                setDateRange(
                  e.target.value as "7d" | "30d" | "90d" | "all"
                )
              }
              className="min-h-[44px] w-auto"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
              <option value="all">All time</option>
            </Select>
          </div>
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
              aria-labelledby="analytics-chart-heading"
              className="rounded-lg border border-border bg-surface p-24 shadow-sm"
            >
              <div className="mb-16 flex flex-wrap items-center justify-between gap-12">
                <div className="flex items-center gap-12">
                  <Icon name="show_chart" size={20} className="text-text-muted" />
                  <h2
                    id="analytics-chart-heading"
                    className="font-title text-title-lg text-text"
                  >
                    Views vs applications
                  </h2>
                </div>
                <div className="flex items-center gap-12 font-label text-label-sm text-text-muted">
                  <span className="inline-flex items-center gap-4">
                    <span className="h-[10px] w-[10px] rounded-sm bg-primary inline-block" />
                    Views
                  </span>
                  <span className="inline-flex items-center gap-4">
                    <span className="h-[10px] w-[10px] rounded-sm bg-accent inline-block" />
                    Applications
                  </span>
                </div>
              </div>
              {dailyChart.length === 0 ? (
                <p className="font-body text-body-md text-text-muted">
                  No analytics recorded in this date range.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <div
                    className="flex items-end gap-12 min-w-[480px] h-[180px] pt-16"
                    role="img"
                    aria-label="Bar chart of daily job views and applications"
                  >
                    {dailyChart.map((item) => (
                      <div
                        key={item.date}
                        className="flex flex-1 min-w-[28px] flex-col items-center justify-end gap-8 h-full"
                      >
                        <div className="flex items-end gap-4 h-full w-full justify-center">
                          <div
                            className="w-[10px] rounded-t-sm bg-primary transition-all duration-150 ease-out"
                            style={{
                              height: `${Math.max(
                                item.views > 0 ? 2 : 0,
                                (item.views / chartMax) * 100
                              )}%`,
                            }}
                            title={`${formatDate(item.date)}: ${item.views.toLocaleString()} views`}
                          />
                          <div
                            className="w-[10px] rounded-t-sm bg-accent transition-all duration-150 ease-out"
                            style={{
                              height: `${Math.max(
                                item.applications > 0 ? 2 : 0,
                                (item.applications / chartMax) * 100
                              )}%`,
                            }}
                            title={`${formatDate(item.date)}: ${item.applications.toLocaleString()} applications`}
                          />
                        </div>
                        <span className="font-mono text-[10px] text-text-muted whitespace-nowrap">
                          {new Date(item.date).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            <section
              aria-labelledby="per-job-heading"
              className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm"
            >
              <div className="flex items-center gap-12 border-b border-border px-24 py-16">
                <Icon name="work" size={20} className="text-text-muted" />
                <h2
                  id="per-job-heading"
                  className="font-title text-title-lg text-text"
                >
                  Performance by role
                </h2>
              </div>
              {perJob.length === 0 ? (
                <div className="p-24 font-body text-body-md text-text-muted">
                  No role performance recorded in this date range.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-border bg-surface-subtle/60">
                        {["Role", "Views", "Applications", "Conversion rate"].map(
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
                      {perJob.map((item) => {
                        const rate =
                          item.views > 0
                            ? ((item.applications / item.views) * 100).toFixed(1)
                            : "0.0";
                        return (
                          <tr
                            key={item.job}
                            className="transition-colors duration-150 ease-out hover:bg-surface-subtle/50"
                          >
                            <td className="px-24 py-16 font-title text-title-md text-text">
                              {jobs.find((job) => job.job_id === item.job)?.title ??
                                `#${item.job.slice(0, 8)}`}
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
              )}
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
