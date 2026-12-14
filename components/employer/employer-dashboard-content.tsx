"use client";

import { useEffect, useCallback, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { EmployerService } from "@/lib/services/employer";
import { AnalyticsService } from "@/lib/services/analytics";
import type { Employer, Job, Analytics } from "@/lib/types/api";
import Link from "next/link";
import {
  Briefcase,
  Users,
  BarChart3,
  Plus,
  ArrowRight,
  TrendingUp,
  Eye,
  Building2,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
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
      <main className="bg-background min-h-screen pt-24 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-border border-t-primary animate-spin" />
            <p className="text-text-muted text-sm mt-3">Loading dashboard…</p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="bg-background min-h-screen pt-24 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <EmptyState title="Unable to load dashboard" description={error} />
        </div>
      </main>
    );
  }

  return (
    <main className="bg-background min-h-screen pt-24 pb-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Welcome bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-text-muted text-sm mb-1">Welcome back</p>
            <h1 className="text-2xl font-display font-bold text-text tracking-tight">
              {profile?.company_name ?? user?.email?.split("@")[0] ?? "Employer"}
            </h1>
          </div>
          <Link
            href="/dashboard/employer/jobs/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all"
          >
            <Plus className="w-4 h-4" />
            Post a Job
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            title="Active jobs"
            value={activeJobs}
            icon={<Briefcase className="w-5 h-5" />}
          />
          <StatCard
            title="Total views"
            value={totalViews.toLocaleString()}
            icon={<Eye className="w-5 h-5" />}
          />
          <StatCard
            title="Applications"
            value={totalApplications}
            icon={<Users className="w-5 h-5" />}
          />
          <StatCard
            title="Conversion"
            value={`${conversionRate}%`}
            accent
            icon={<TrendingUp className="w-5 h-5" />}
            trend={{
              label: "applications / views",
              value: 0,
              positive: true,
            }}
          />
        </div>

        {/* Main grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent jobs */}
          <div className="lg:col-span-2 rounded-card border border-border bg-surface shadow-soft overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-border">
              <div className="flex items-center gap-3">
                <Briefcase className="w-4 h-4 text-text-muted" />
                <h2 className="font-display font-bold text-text">Your job postings</h2>
              </div>
              <Link
                href="/dashboard/employer/jobs"
                className="flex items-center gap-1 text-primary text-xs font-semibold hover:underline"
              >
                View all <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            {jobs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
                <EmptyState
                  title="No jobs posted yet"
                  description="Post your first job to start attracting candidates"
                  action={{ label: "Post a Job", href: "/dashboard/employer/jobs/new" }}
                />
              </div>
            ) : (
              <div className="divide-y divide-border">
                {jobs.slice(0, 5).map((job: Job) => (
                  <div key={job.job_id} className="flex items-center justify-between px-6 py-4 hover:bg-muted/50 transition-colors group">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4 text-text-muted" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-text font-semibold text-sm truncate">
                          {job.title}
                        </p>
                        <p className="text-text-muted text-xs capitalize">
                          {job.job_type.replace("-", " ")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <Badge
                        variant={
                          job.is_active ? "default" : "outline"
                        }
                        className="text-[10px]"
                      >
                        {job.is_active ? "Active" : "Closed"}
                      </Badge>
                      <Link
                        href={`/dashboard/employer/jobs/${job.job_id}`}
                        className="opacity-0 group-hover:opacity-100 w-7 h-7 rounded-lg bg-muted flex items-center justify-center transition-all"
                      >
                        <ExternalLink className="w-3 h-3 text-text-muted" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Quick actions */}
            <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
              <div className="px-6 py-5 border-b border-border">
                <h2 className="font-display font-bold text-text">Quick actions</h2>
              </div>
              <div className="p-4 space-y-2">
                {[
                  {
                    label: "Manage applications",
                    href: "/dashboard/employer/applications",
                    icon: Users,
                  },
                  {
                    label: "View analytics",
                    href: "/dashboard/analytics",
                    icon: BarChart3,
                  },
                  {
                    label: "Edit company profile",
                    href: "/dashboard/employer/profile",
                    icon: Building2,
                  },
                  {
                    label: "Post new job",
                    href: "/dashboard/employer/jobs/new",
                    icon: Plus,
                  },
                ].map(({ label, href, icon: Icon }) => (
                  <Link
                    key={label}
                    href={href}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-text-muted hover:bg-primary/5 hover:text-primary transition-colors block"
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                    <ChevronRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Company card */}
            <div className="rounded-card border border-border bg-surface shadow-soft p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-text font-semibold text-sm">
                    {profile?.company_name ?? "Your company"}
                  </p>
                  <p className="text-text-muted text-xs">Company profile</p>
                </div>
              </div>

              {profile?.company_description && (
                <p className="text-text-muted text-xs leading-relaxed mb-4 line-clamp-3">
                  {profile.company_description}
                </p>
              )}

              {profile?.website && (
                <a
                  href={profile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-primary text-xs font-semibold hover:underline"
                >
                  <ExternalLink className="w-3 h-3" />
                  {profile.website.replace(/^https?:\/\//, "")}
                </a>
              )}

              {!profile?.company_description && !profile?.website && (
                <Link
                  href="/dashboard/employer/profile"
                  className="text-primary text-xs font-semibold hover:underline"
                >
                  Complete your profile →
                </Link>
              )}
            </div>

            {/* Analytics strip */}
            {analytics.length > 0 && (
              <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
                <div className="flex items-center justify-between px-6 py-5 border-b border-border">
                  <div className="flex items-center gap-3">
                    <BarChart3 className="w-4 h-4 text-text-muted" />
                    <h2 className="font-display font-bold text-text">Recent analytics</h2>
                  </div>
                  <Link href="/dashboard/analytics" className="text-primary text-xs font-semibold hover:underline flex items-center gap-1">
                    Full report <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr>
                        {["Date", "Views", "Applications", "Conversion"].map((h) => (
                          <th
                            key={h}
                            className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider border-b border-border"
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
                          <tr key={item.analytics_id} className="hover:bg-muted/50 transition-colors">
                            <td className="px-6 py-4 text-text-muted text-sm">
                              {new Date(item.date).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 text-text text-sm font-semibold">
                              {item.views}
                            </td>
                            <td className="px-6 py-4 text-text text-sm font-semibold">
                              {item.applications}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`text-sm font-bold ${parseFloat(conv) > 5 ? "text-success" : "text-text-muted-soft"}`}>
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
