"use client";

import { useEffect, useCallback, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { JobSeekerService } from "@/lib/services/job-seeker";
import { JobService } from "@/lib/services/job";
import type { Application, Job } from "@/lib/types/api";
import Link from "next/link";
import {
  Icon,
} from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { JobCard } from "@/components/jobs/job-card";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatRelativeTime } from "@/lib/utils";
import { useRouter } from "next/navigation";

const STATUS_CONFIG: Record<string, { label: string; variant: string }> = {
  pending: { label: "Pending", variant: "outline" },
  reviewed: { label: "Reviewed", variant: "outline" },
  accepted: { label: "Accepted", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
};

export function JobSeekerDashboardContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "job_seeker") router.push("/dashboard");
  }, [user, router]);

  const [applications, setApplications] = useState<Application[]>([]);
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!requireAuth() || !user) return;
    setLoading(true);
    setError(null);
    try {
      const [appsRes, jobsRes] = await Promise.all([
        JobSeekerService.getApplications(),
        JobService.getJobs(1, {}),
      ]);
      setApplications(appsRes.results);
      setRecentJobs(jobsRes.results.slice(0, 4));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, [requireAuth, user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const counts = {
    total: applications.length,
    pending: applications.filter((a: Application) => a.status === "pending").length,
    accepted: applications.filter((a: Application) => a.status === "accepted").length,
    rejected: applications.filter((a: Application) => a.status === "rejected").length,
  };

  const recent = applications.slice(0, 5);

  if (loading) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-16">
            <div>
              <p className="font-body text-body-sm text-text-muted mb-1">Welcome back</p>
              <h1 className="font-display text-2xl font-bold text-text tracking-tight">
                {user?.email?.split("@")[0] ?? "There"}
              </h1>
            </div>
            <Link href="/jobs" className="inline-flex items-center gap-2 px-24 py-2 rounded-card border border-border bg-surface text-text font-medium hover:bg-primary hover:text-primary-foreground transition-colors duration-150 ease-out">
              Browse jobs <Icon name="arrow_forward" size="18px" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-16">
            {[...Array(4)].map((_, i) => (
              <StatCard key={i} title="Loading" value="—" />
            ))}
          </div>
          <div className="grid lg:grid-cols-3 gap-32">
            <div className="lg:col-span-2">
              <div className="h-[320px] rounded-card border border-border bg-surface/50 animate-pulse" />
            </div>
            <div className="space-y-32">
              <div className="h-[192px] rounded-card border border-border bg-surface/50 animate-pulse" />
              <div className="h-[192px] rounded-card border border-border bg-surface/50 animate-pulse" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <EmptyState title="Unable to load dashboard" description={error} action={{ label: "Try again", href: "/jobs" }} />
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
              {user?.email?.split("@")[0] ?? "There"}
            </h1>
          </div>
          <Link href="/jobs" className="inline-flex items-center gap-2 px-24 py-2 rounded-card border border-border bg-surface text-text font-medium hover:bg-primary hover:text-primary-foreground transition-colors duration-150 ease-out">
            Browse jobs <Icon name="arrow_forward" size="18px" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-16 mb-48">
          <StatCard
            title="Total applications"
            value={counts.total}
            icon={<Icon name="assignment" size="20px" />}
          />
          <StatCard
            title="Pending"
            value={counts.pending}
            icon={<Icon name="schedule" size="20px" />}
            trend={counts.pending > 0 ? { label: "applications", value: 0, positive: true } : undefined}
          />
          <StatCard
            title="Accepted"
            value={counts.accepted}
            icon={<Icon name="check_circle" size="20px" />}
            accent={counts.accepted > 0}
          />
          <StatCard
            title="Rejected"
            value={counts.rejected}
            icon={<Icon name="cancel" size="20px" />}
          />
        </div>

        <div className="grid lg:grid-cols-3 gap-32">
          <div className="lg:col-span-2 rounded-card border border-border bg-surface shadow-soft overflow-hidden">
            <div className="flex items-center justify-between px-32 py-24 border-b border-border">
              <div className="flex items-center gap-4">
                <Icon name="assignment" size="20px" className="text-text-muted" />
                <h2 className="font-display font-bold text-text">Recent applications</h2>
              </div>
              <Link
                href="/dashboard/applications"
                className="flex items-center gap-2 font-text text-xs font-semibold text-primary hover:underline"
              >
                View all <Icon name="arrow_forward" size="16px" />
              </Link>
            </div>

            {applications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-80 px-24 text-center">
                <EmptyState
                  title="No applications yet"
                  description="Start applying to jobs to track them here."
                  action={{ label: "Browse Jobs", href: "/jobs" }}
                />
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recent.map((app: Application) => (
                  <div key={app.application_id} className="flex items-center gap-16 px-32 py-24 hover:bg-surface/50 transition-colors duration-150 ease-out">
                    <div className="w-9 h-9 rounded bg-muted/50 flex items-center justify-center shrink-0">
                      <Icon name="assignment" size="16px" className="text-text-muted" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-text font-semibold text-sm truncate">
                        {(app as any).job_details?.title ?? `Application #${app.application_id.slice(0, 8)}`}
                      </p>
                      <p className="font-body text-body-sm text-text-muted mt-0.5">
                        {formatRelativeTime(app.applied_at)}
                      </p>
                    </div>
                    <Badge variant={STATUS_CONFIG[app.status]?.variant as any} className="text-[10px] shrink-0">
                      {STATUS_CONFIG[app.status]?.label}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-32">
            <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
              <div className="px-32 py-24 border-b border-border">
                <h2 className="font-display font-bold text-text">Quick links</h2>
              </div>
              <div className="p-16 space-y-8">
                {[
                  { label: "Browse Jobs", href: "/jobs", icon: "work" },
                  { label: "My Applications", href: "/dashboard/applications", icon: "assignment" },
                  { label: "Edit Profile", href: "/dashboard/job-seeker/profile", icon: "person" },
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

            <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
              <div className="px-32 py-24 border-b border-border">
                <h2 className="font-display font-bold text-text">Jobs you might like</h2>
              </div>
              <div className="p-16">
                {recentJobs.length === 0 ? (
                  <EmptyState title="No jobs yet" description="" />
                ) : (
                  <div className="space-y-16">
                    {recentJobs.map((job) => (
                      <JobCard key={job.job_id} job={job} />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default JobSeekerDashboardContent;
