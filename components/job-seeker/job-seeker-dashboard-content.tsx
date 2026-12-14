"use client";

import { useEffect, useCallback, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { JobSeekerService } from "@/lib/services/job-seeker";
import { JobService } from "@/lib/services/job";
import type { Application, Job } from "@/lib/types/api";
import Link from "next/link";
import {
  Briefcase,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  ArrowRight,
  Search,
  MapPin,
  BanknoteIcon,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { JobCard } from "@/components/jobs/job-card";
import { StatCard } from "@/components/ui/stat-card";
import { EmptyState } from "@/components/ui/empty-state";
import { formatRelativeTime } from "@/lib/utils";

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
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-text-muted text-sm mb-1">Welcome back</p>
            <h1 className="text-2xl font-display font-bold text-text tracking-tight">
              {user?.email?.split("@")[0] ?? "There"}
            </h1>
          </div>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-card border border-border bg-surface text-text font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
          >
            Browse Jobs <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <StatCard key={i} title="Loading" value="—" />
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="h-96 rounded-card border border-border bg-surface shadow-soft animate-pulse" />
          </div>
          <div className="space-y-6">
            <div className="h-48 rounded-card border border-border bg-surface shadow-soft animate-pulse" />
            <div className="h-48 rounded-card border border-border bg-surface shadow-soft animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8">
        <EmptyState
          title="Unable to load dashboard"
          description={error}
          action={{ label: "Try again", href: "/jobs" }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-text-muted text-sm mb-1">Welcome back</p>
          <h1 className="text-2xl font-display font-bold text-text tracking-tight">
            {user?.email?.split("@")[0] ?? "There"}
          </h1>
        </div>
        <Button asChild>
          <Link href="/jobs">
            Browse Jobs <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          title="Total applications"
          value={counts.total}
          icon={<FileText className="w-5 h-5" />}
        />
        <StatCard
          title="Pending"
          value={counts.pending}
          icon={<Clock className="w-5 h-5" />}
          trend={counts.pending > 0 ? { label: "applications", value: 0, positive: true } : undefined}
        />
        <StatCard
          title="Accepted"
          value={counts.accepted}
          icon={<CheckCircle className="w-5 h-5" />}
          accent={counts.accepted > 0}
        />
        <StatCard
          title="Rejected"
          value={counts.rejected}
          icon={<XCircle className="w-5 h-5" />}
        />
      </div>

      {/* Main grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent applications — 2 cols */}
        <div className="lg:col-span-2 rounded-card border border-border bg-surface shadow-soft overflow-hidden">
          <div className="flex items-center justify-between px-6 py-5 border-b border-border">
            <div className="flex items-center gap-3">
              <FileText className="w-4 h-4 text-text-muted" />
              <h2 className="font-display font-bold text-text">Recent applications</h2>
            </div>
            <Link
              href="/dashboard/applications"
              className="flex items-center gap-1 text-primary text-xs font-semibold hover:underline"
            >
              View all <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {applications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
              <EmptyState
                title="No applications yet"
                description="Start applying to jobs to track them here."
                action={{ label: "Browse Jobs", href: "/jobs" }}
              />
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recent.map((app: Application) => (
                <div key={app.application_id} className="flex items-center gap-4 px-6 py-4 hover:bg-muted/50 transition-colors">
                  <div className="w-9 h-9 rounded-lg bg-muted/50 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-text-muted" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-text font-semibold text-sm truncate">
                      {(app as any).job_details?.title ?? `Application #${app.application_id.slice(0, 8)}`}
                    </p>
                    <p className="text-text-muted text-xs mt-0.5">
                      {formatRelativeTime(app.applied_at)}
                    </p>
                  </div>
                  <Badge
                    variant={STATUS_CONFIG[app.status]?.variant as any}
                    className="text-[10px]"
                  >
                    {STATUS_CONFIG[app.status]?.label}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right col */}
        <div className="space-y-6">
          {/* Quick links */}
          <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
            <div className="px-6 py-5 border-b border-border">
              <h2 className="font-display font-bold text-text">Quick links</h2>
            </div>
            <div className="p-4 space-y-2">
              {[
                { label: "Browse Jobs", href: "/jobs", icon: Briefcase },
                { label: "My Applications", href: "/dashboard/applications", icon: FileText },
                { label: "Edit Profile", href: "/dashboard/job-seeker/profile", icon: FileText },
              ].map(({ label, href, icon: Icon }) => (
                <Link
                  key={label}
                  href={href}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-text-muted hover:bg-primary/5 hover:text-primary transition-colors block"
                >
                  <Icon className="w-4 h-4" />
                  {label}
                  <ArrowRight className="w-3 h-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </div>
          </div>

          {/* Latest jobs for you */}
          <div className="rounded-card border border-border bg-surface shadow-soft overflow-hidden">
            <div className="px-6 py-5 border-b border-border">
              <h2 className="font-display font-bold text-text">Jobs you might like</h2>
            </div>
            <div className="p-4">
              {recentJobs.length === 0 ? (
                <EmptyState title="No jobs yet" description="" />
              ) : (
                <div className="space-y-4">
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
  );
}

export default JobSeekerDashboardContent;
