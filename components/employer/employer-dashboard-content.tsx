"use client";

import { useEffect, useCallback, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { EmployerService } from "@/lib/services/employer";
import { AnalyticsService } from "@/lib/services/analytics";
import type { Employer, Job, Analytics } from "@/lib/types/api";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";

export function EmployerDashboardContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "employer") router.push("/dashboard");
  }, [user, router]);

  const [profile, setProfile] = useState<Employer | null>(null);
  const [analytics, setAnalytics] = useState<Analytics[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = useCallback(async () => {
    if (!requireAuth() || !user) return;
    setLoading(true);
    setError(null);
    try {
      const [profileRes, analyticsRes, jobsRes] = await Promise.all([
        EmployerService.getProfile(user.user_id),
        AnalyticsService.getAnalytics(),
        EmployerService.getJobs(),
      ]);
      setProfile(profileRes);
      setAnalytics(analyticsRes.results);
      setJobs(jobsRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [requireAuth, user]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const totalViews = analytics.reduce((sum: number, a: Analytics) => sum + a.views, 0);
  const totalApplications = analytics.reduce((sum: number, a: Analytics) => sum + a.applications, 0);
  const activeJobs = jobs.filter((j: Job) => j.is_active).length;
  const conversionRate = totalViews > 0 ? ((totalApplications / totalViews) * 100).toFixed(1) : "0.0";

  if (loading) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center justify-center py-48">
            <div className="w-8 h-8 rounded-full border-2 border-border border-t-primary animate-spin" />
            <p className="font-body text-body-sm text-text-muted mt-4">Loading dashboard…</p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <EmptyState title="Unable to load dashboard" description={error} />
        </div>
      </main>
    );
  }

  return (
    <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-16 mb-48">
          <div>
            <p className="font-body text-body-sm text-text-muted mb-1">Welcome back</p>
            <h1 className="font-display text-2xl font-bold text-text tracking-tight">
              {profile?.company_name ?? user?.email?.split("@")[0] ?? "Employer"}
            </h1>
          </div>
          <Link
            href="/dashboard/employer/jobs/new"
            className="inline-flex items-center gap-2 px-24 py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors duration-150 ease-out"
          >
            <Icon name="add" size="20px" />
            Post a job
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-16 mb-48">
          <StatCard
            title="Active jobs"
            value={activeJobs}
            icon={<Icon name="work" size="20px" />}
          />
          <StatCard
            title="Total views"
            value={totalViews.toLocaleString()}
            icon={<Icon name="visibility" size="20px" />}
          />
          <StatCard
            title="Applications"
            value={totalApplications}
            icon={<Icon name="people" size="20px" />}
          />
          <StatCard
            title="Conversion"
            value={`${conversionRate}%`}
            accent
            icon={<Icon name="trending_up" size="20px" />}
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-32">
          <div className="lg:col-span-2 rounded-card border border-border bg-surface shadow-soft overflow-hidden">
            <div className="flex items-center justify-between px-32 py-24 border-b border-border">
              <div className="flex items-center gap-4">
                <Icon name="work" size="20px" className="text-text-muted" />
                <h2 className="font-display font-bold text-text">Your job postings</h2>
              </div>
              <Link
                href="/dashboard/employer/jobs"
                className="flex items-center gap-2 font-text text-xs font-semibold text-primary hover:underline"
              >
                View all <Icon name="arrow_forward" size="16px" />
              </Link>
            </div>

            {jobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-80 px-24 text-center">
                <EmptyState
                  title="No jobs posted yet"
                  description="Post your first job to start attracting candidates"
                  action={{ label: "Post a Job", href: "/dashboard/employer/jobs/new" }}
                />
              </div>
            ) : (
              <div className="divide-y divide-border">
                {jobs.slice(0, 5).map((job: Job) => (
                  <div key={job.job_id} className="flex items-center justify-between px-32 py-24 hover:bg-surface/50 transition-colors duration-150 ease-out group">
                    <div className="flex items-center gap-16 min-w-0">
                      <div className="w-9 h-9 rounded bg-muted/50 flex items-center justify-center shrink-0">
                        <Icon name="work" size="16px" className="text-text-muted" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-text font-semibold text-sm truncate">
                          {job.title}
                        </p>
                        <p className="font-body text-body-xs text-text-muted capitalize">
                          {job.job_type.replace("-", " ")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <Badge
                        variant={job.is_active ? "default" : "outline"}
                        className="text-[10px]"
                      >
                        {job.is_active ? "Active" : "Closed"}
                      </Badge>
                      <Link
                        href={`/dashboard/employer/jobs/${job.job_id}`}
                        className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded bg-muted flex items-center justify-center transition-all duration-150 ease-out"
                      >
                        <Icon name="open_in_new" size="16px" className="text-text-muted" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-32">
            <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
              <div className="px-32 py-24 border-b border-border">
                <h2 className="font-display font-bold text-text">Quick actions</h2>
              </div>
              <div className="p-16 space-y-8">
                {[
                  { label: "Manage applications", href: "/dashboard/employer/applications", icon: "people" },
                  { label: "View Analytics", href: "/dashboard/analytics", icon: "bar_chart" },
                  { label: "Edit company profile", href: "/dashboard/employer/profile", icon: "business" },
                  { label: "Post New Job", href: "/dashboard/employer/jobs/new", icon: "add" },
                ].map(({ label, href, icon }) => (
                  <Link
                    key={label}
                    href={href}
                    className="flex items-center gap-4 px-4 py-3 rounded-lg text-sm font-medium text-text-muted hover:bg-primary/5 hover:text-primary transition-colors duration-150 ease-out block"
                  >
                    <Icon name={icon} size="18px" />
                    {label}
                    <Icon name="arrow_forward" size="16px" className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity duration-150 ease-out" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-card border border-border bg-surface shadow-soft p-24">
              <div className="flex items-center gap-4 mb-16">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Icon name="business" size="20px" />
                </div>
                <div>
                  <p className="font-text font-semibold text-sm">
                    {profile?.company_name ?? "Your company"}
                  </p>
                  <p className="font-body text-body-xs text-text-muted">Company profile</p>
                </div>
              </div>

              {profile?.company_description && (
                <p className="font-body text-body-xs text-text-muted leading-relaxed mb-24 line-clamp-3">
                  {profile.company_description}
                </p>
              )}

              {profile?.website && (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 font-text text-xs font-semibold text-primary hover:underline"
                >
                  <Icon name="open_in_new" size="16px" />
                  {profile.website.replace(/^https?:\/\//, "")}
                </a>
              )}

              {!profile?.company_description && !profile?.website && (
                <Link
                  href="/dashboard/employer/profile"
                  className="font-text text-xs font-semibold text-primary hover:underline"
                >
                  Complete your profile →
                </Link>
              )}
            </div>

            {analytics.length > 0 && (
              <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
                <div className="flex items-center justify-between px-32 py-24 border-b border-border">
                  <div className="flex items-center gap-4">
                    <Icon name="bar_chart" size="20px" className="text-text-muted" />
                    <h2 className="font-display font-bold text-text">Recent analytics</h2>
                  </div>
                  <Link href="/dashboard/analytics" className="font-text text-xs font-semibold text-primary hover:underline flex items-center gap-2">
                    Full report <Icon name="arrow_forward" size="16px" />
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr>
                        {["Date", "Views", "Applications", "Conversion"].map((h) => (
                          <th
                            key={h}
                            className="px-24 py-12 text-left text-text font-sm font-semibold text-text-muted uppercase tracking-wider border-b border-border"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {analytics.slice(0, 5).map((item: Analytics) => {
                        const conv = item.views > 0 ? ((item.applications / item.views) * 100).toFixed(1) : "0.0";
                        return (
                          <tr key={item.analytics_id} className="hover:bg-surface/50 transition-colors duration-150 ease-out">
                            <td className="px-24 py-16 font-body text-body-sm text-text-muted">
                              {new Date(item.date).toLocaleDateString()}
                            </td>
                            <td className="px-24 py-16 font-body text-body-sm text-text font-semibold">
                              {item.views}
                            </td>
                            <td className="px-24 py-16 font-body text-body-sm text-text font-semibold">
                              {item.applications}
                            </td>
                            <td className="px-24 py-16">
                              <span className={`font-text text-sm font-bold ${parseFloat(conv) > 5 ? "text-success" : "text-text-muted"}`}>
                                {conv}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default EmployerDashboardContent;
