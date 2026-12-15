"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { EmployerService } from "@/lib/services/employer";
import type { Job, Application } from "@/lib/types/api";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { formatRelativeTime } from "@/lib/utils";

const STATUS_CONFIG: Record<string, { label: string; variant: string }> = {
  pending: { label: "Pending", variant: "outline" },
  reviewed: { label: "Reviewed", variant: "outline" },
  accepted: { label: "Accepted", variant: "default" },
  rejected: { label: "Rejected", variant: "destructive" },
};

export function EmployerApplicationsPageContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "employer") router.push("/dashboard");
  }, [user, router]);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [appsLoading, setAppsLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedApp, setExpandedApp] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadJobs = useCallback(async () => {
    if (!requireAuth()) return;
    try {
      const jobsData = await EmployerService.getJobs();
      setJobs(jobsData);
      if (jobsData.length > 0) {
        setSelectedJob(jobsData[0].job_id);
        loadApplications(jobsData[0].job_id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, [requireAuth]);

  const loadApplications = async (jobId: string) => {
    setAppsLoading(true);
    try {
      const res = await EmployerService.getApplicationsForJob(jobId);
      setApplications(res.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load applications");
    } finally {
      setAppsLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const handleJobSelect = (jobId: string) => {
    setSelectedJob(jobId);
    setExpandedApp(null);
    setSearch("");
    setStatusFilter("all");
    loadApplications(jobId);
  };

  const handleStatusChange = async (appId: string, status: Application["status"]) => {
    setUpdating(appId);
    try {
      await EmployerService.updateApplicationStatus(appId, status);
      setApplications((prev) =>
        prev.map((a) => a.application_id === appId ? { ...a, status } : a)
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setUpdating(null);
    }
  };

  const filtered = applications.filter((app) => {
    const details = app.job_seeker_details;
    const name = details?.full_name?.toLowerCase() ?? "";
    const email = details?.email?.toLowerCase() ?? "";
    const matchesSearch = name.includes(search.toLowerCase()) || email.includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const counts = {
    total: applications.length,
    pending: applications.filter((a) => a.status === "pending").length,
    reviewed: applications.filter((a) => a.status === "reviewed").length,
    accepted: applications.filter((a) => a.status === "accepted").length,
    rejected: applications.filter((a) => a.status === "rejected").length,
  };

  const selectedJobData = jobs.find((j) => j.job_id === selectedJob);

  if (loading) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col items-center justify-center py-48">
            <div className="w-8 h-8 rounded-full border-2 border-border border-t-primary animate-spin" />
            <p className="font-body text-body-sm text-text-muted mt-4">Loading…</p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-7xl mx-auto">
          <EmptyState title="Unable to load" description={error} />
        </div>
      </main>
    );
  }

  return (
    <main className="bg-bg min-h-screen pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-16 lg:px-24">
        <div className="flex items-center gap-4 mb-48">
          <Link
            href="/dashboard"
            className="w-9 h-9 rounded-card border border-border bg-surface flex items-center justify-center text-text-muted hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
          >
            <Icon name="arrow_back" size="18px" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-text tracking-tight">
              Applications
            </h1>
            <p className="font-body text-body-sm text-text-muted">
              Review and manage candidate applications
            </p>
          </div>
        </div>

        {jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[40vh] text-center">
            <EmptyState
              title="No jobs posted yet"
              description="Post a job to start receiving applications"
              action={{ label: "Post a Job", href: "/dashboard/employer/jobs/new" }}
            />
          </div>
        ) : (
          <div className="grid lg:grid-cols-[280px_1fr] gap-32">
            <div className="space-y-8">
              <p className="font-text font-sm text-text uppercase tracking-wider px-1 mb-8">
                Your jobs
              </p>
              {jobs.map((job) => {
                const jobApps = applications.filter((a) => a.job === job.job_id);
                return (
                  <button
                    key={job.job_id}
                    onClick={() => handleJobSelect(job.job_id)}
                    className={`w-full text-left px-4 py-3 rounded-card border transition-all duration-150 ease-out ${selectedJob === job.job_id ? "border-primary bg-primary/5" : "border-border bg-surface hover:border-primary/50 hover:bg-surface-subtle"}`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className={`text-sm font-semibold leading-snug ${selectedJob === job.job_id ? "text-text" : "text-text-muted"}`}>
                        {job.title}
                      </p>
                      <span className={`text-xs font-bold px-8 py-0.5 rounded-full shrink-0 ${selectedJob === job.job_id ? "bg-primary/10 text-primary" : "bg-muted/50 text-text-muted"}`}>
                        {selectedJob === job.job_id ? counts.total : "—"}
                      </span>
                    </div>
                    <p className={`text-xs capitalize ${selectedJob === job.job_id ? "text-text" : "text-text-muted"}`}>
                      {job.job_type.replace("-", " ")} · {job.is_active ? "Active" : "Closed"}
                    </p>
                  </button>
                );
              })}
            </div>

            <div>
              {selectedJobData && (
                <div className="rounded-card border border-border bg-surface shadow-soft p-24 mb-32">
                  <div className="flex items-start justify-between gap-4 mb-24">
                    <div>
                      <h2 className="font-display font-bold text-text">{selectedJobData.title}</h2>
                      <p className="font-body text-body-sm text-text-muted capitalize">{selectedJobData.job_type.replace("-", " ")}</p>
                    </div>
                    <Badge variant={selectedJobData.is_active ? "default" : "outline"} className="text-[10px]">
                      {selectedJobData.is_active ? "Active" : "Closed"}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-5 gap-8">
                    {[...Object.keys(counts)].map((key) => {
                      const label = key === "all" ? "All" : STATUS_CONFIG[key]?.label || key;
                      const isActive = statusFilter === key;
                      return (
                        <button
                          key={key}
                          onClick={() => setStatusFilter(key)}
                          className={`rounded-lg px-4 py-8 text-center transition-all duration-150 ease-out border ${isActive ? "bg-primary/10 border-primary text-primary" : "border-border bg-surface hover:bg-surface-subtle hover:text-text"}`}
                        >
                          <p className={`text-xl font-display font-bold ${isActive ? "text-text" : "text-text-muted"}`}>{counts[key as keyof typeof counts]}</p>
                          <p className={`text-xs mt-0.5 ${isActive ? "text-text" : "text-text-muted"}`}>{label}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="relative mb-16">
                <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <Input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search candidates by name or email…"
                  className="pl-12"
                />
              </div>

              {appsLoading ? (
                <div className="flex items-center justify-center py-48">
                  <div className="w-6 h-6 rounded-full border-2 border-border border-t-primary animate-spin" />
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-80 text-center">
                  <EmptyState
                    title={
                      applications.length === 0
                        ? "No applications yet"
                        : "No results match your filters"
                    }
                    description="Try adjusting your search or filters"
                  />
                </div>
              ) : (
                <div className="space-y-16">
                  {filtered.map((app) => {
                    const details = app.job_seeker_details;
                    const resume = app.resume_details;
                    const config = STATUS_CONFIG[app.status] ?? STATUS_CONFIG.pending;
                    const isExpanded = expandedApp === app.application_id;
                    const isUpdating = updating === app.application_id;

                    return (
                      <div
                        key={app.application_id}
                        className="rounded-card border border-border bg-surface shadow-soft overflow-hidden transition-all duration-150 ease-out"
                      >
                        <button
                          className="w-full flex items-center gap-4 px-4 py-24 text-left hover:bg-surface/50 transition-colors duration-150 ease-out"
                          onClick={() => setExpandedApp(isExpanded ? null : app.application_id)}
                        >
                          <div className="w-10 h-10 rounded bg-muted/50 flex items-center justify-center shrink-0">
                            <span className="font-text font-semibold text-sm text-text-muted">
                              {details?.full_name?.charAt(0)?.toUpperCase() ?? "?"}
                            </span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <p className="font-text font-semibold text-sm truncate">
                                {details?.full_name ?? "Unknown Applicant"}
                              </p>
                            </div>
                            <p className="font-body text-body-xs text-text-muted truncate">{details?.email}</p>
                          </div>
                          <div className="flex items-center gap-4 shrink-0">
                            <span className="font-body text-body-xs text-text-muted hidden sm:block">
                              {formatRelativeTime(app.applied_at)}
                            </span>
                            <Badge variant={config.variant as any} className="text-[10px] shrink-0">
                              {config.label}
                            </Badge>
                            <Icon name="expand_more" size="20px" className={`text-text-muted transition-transform duration-150 ease-out ${isExpanded ? "rotate-180" : ""}`} />
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="border-t border-border/50 px-4 py-24 space-y-24">
                            <div className="flex flex-wrap gap-16 text-sm">
                              {details?.email && (
                                <a href={`mailto:${details.email}`} className="flex items-center gap-2 font-body text-body-sm text-text-muted hover:text-primary transition-colors duration-150 ease-out">
                                  <Icon name="email" size="16px" />
                                  {details.email}
                                </a>
                              )}
                              {details?.phone_number && (
                                <a href={`tel:${details.phone_number}`} className="flex items-center gap-2 font-body text-body-sm text-text-muted hover:text-primary transition-colors duration-150 ease-out">
                                  <Icon name="phone" size="16px" />
                                  {details.phone_number}
                                </a>
                              )}
                              <span className="flex items-center gap-2 font-body text-body-sm text-text-muted">
                                <Icon name="calendar_today" size="16px" />
                                Applied {new Date(app.applied_at).toLocaleDateString()}
                              </span>
                            </div>

                            {app.cover_letter && (
                              <div>
                                <p className="font-text font-sm text-text uppercase tracking-wider mb-8">
                                  Cover letter
                                </p>
                                <p className="font-body text-body-sm text-text-muted leading-relaxed bg-surface/50 rounded-lg p-16 border border-border/50">
                                  {app.cover_letter}
                                </p>
                              </div>
                            )}

                            {resume?.file_url ? (
                              <div className="flex items-center gap-4">
                                <a
                                  href={resume.file_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 px-12 py-2 rounded-lg border border-border text-sm font-medium text-text-muted hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
                                >
                                  <Icon name="visibility" size="16px" />
                                  Preview resume
                                </a>
                                <a
                                  href={resume.file_url}
                                  download={resume.file_name}
                                  className="flex items-center gap-2 px-12 py-2 rounded-lg border border-border text-sm font-medium text-text-muted hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
                                >
                                  <Icon name="download" size="16px" />
                                  Download
                                </a>
                                {resume.file_name && (
                                  <span className="font-body text-body-xs text-text-muted">{resume.file_name}</span>
                                )}
                              </div>
                            ) : (
                              <p className="font-body text-body-xs text-text-muted flex items-center gap-2">
                                <Icon name="assignment" size="16px" /> No resume uploaded
                              </p>
                            )}

                            <div className="flex flex-wrap gap-4 pt-8 border-t border-border/50">
                              {app.status !== "accepted" && (
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleStatusChange(app.application_id, "accepted")}
                                  className="flex items-center gap-2 px-12 py-2 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 disabled:opacity-50 transition-colors duration-150 ease-out"
                                >
                                  <Icon name="check_circle" size="20px" />
                                  {isUpdating ? "Updating…" : "Accept"}
                                </button>
                              )}
                              {app.status !== "reviewed" && (
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleStatusChange(app.application_id, "reviewed")}
                                  className="flex items-center gap-2 px-12 py-2 rounded-lg border border-primary/50 bg-primary/5 text-primary font-semibold text-sm hover:bg-primary/10 disabled:opacity-50 transition-colors duration-150 ease-out"
                                >
                                  <Icon name="visibility" size="20px" />
                                  Mark reviewed
                                </button>
                              )}
                              {app.status !== "pending" && (
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleStatusChange(app.application_id, "pending")}
                                  className="flex items-center gap-2 px-12 py-2 rounded-lg border border-border bg-surface text-text font-semibold text-sm hover:bg-surface-subtle disabled:opacity-50 transition-colors duration-150 ease-out"
                                >
                                  <Icon name="schedule" size="20px" />
                                  Reset to pending
                                </button>
                              )}
                              {app.status !== "rejected" && (
                                <button
                                  disabled={isUpdating}
                                  onClick={() => handleStatusChange(app.application_id, "rejected")}
                                  className="flex items-center gap-2 px-12 py-2 rounded-lg border border-destructive/50 bg-destructive/5 text-destructive font-semibold text-sm hover:bg-destructive/10 disabled:opacity-50 transition-colors duration-150 ease-out"
                                >
                                  <Icon name="cancel" size="20px" />
                                  Reject
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default EmployerApplicationsPageContent;
