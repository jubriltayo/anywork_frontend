"use client";

import { useEffect, useCallback, useState } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { useRouter } from "next/navigation";
import { EmployerService } from "@/lib/services/employer";
import { formatJobType, getRelativeTime } from "@/lib/utils/job";
import type { Job } from "@/lib/types/api";
import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatDate } from "@/lib/utils";

export function EmployerJobsPageContent() {
  const { requireAuth, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "employer") router.push("/dashboard");
  }, [user, router]);

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!requireAuth()) return;
    setLoading(true);
    setError(null);
    try {
      const jobsRes = await EmployerService.getJobs();
      setJobs(jobsRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, [requireAuth]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (jobId: string) => {
    setDeletingId(jobId);
    try {
      await EmployerService.deleteJob(jobId);
      setJobs((prev) => prev.filter((j) => j.job_id !== jobId));
      setConfirmDeleteId(null);
      setDeletingId(null);
    } catch {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col items-center justify-center py-48">
            <div className="w-8 h-8 rounded-full border-2 border-border border-t-primary animate-spin" />
            <p className="font-body text-body-sm text-text-muted mt-4">Loading jobs…</p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
        <div className="max-w-4xl mx-auto">
          <EmptyState title="Unable to load jobs" description={error} />
        </div>
      </main>
    );
  }

  return (
    <main className="bg-bg min-h-screen pt-24 pb-20 px-16 lg:px-24">
      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        onOpenChange={(open) => {
          if (!open) setConfirmDeleteId(null);
        }}
        title="Delete job posting?"
        description="This cannot be undone. All applications will be removed."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={() => handleDelete(confirmDeleteId!)}
        danger
      />

      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between gap-16 mb-48">
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="w-9 h-9 rounded-card border border-border bg-surface flex items-center justify-center text-text-muted hover:text-primary hover:border-primary transition-colors duration-150 ease-out"
            >
              <Icon name="arrow_back" size="18px" />
            </Link>
            <div>
              <h1 className="font-display text-2xl font-bold text-text tracking-tight">
                My jobs
              </h1>
              <p className="font-body text-body-sm text-text-muted">
                {jobs.length} {jobs.length === 1 ? "posting" : "postings"}
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/employer/jobs/new"
            className="inline-flex items-center gap-2 px-24 py-2 rounded-lg bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors duration-150 ease-out"
          >
            <Icon name="add" size="20px" />
            Post new job
          </Link>
        </div>

        {jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-80 text-center">
            <EmptyState
              title="No jobs posted yet"
              description="Post your first job to start attracting candidates"
              action={{ label: "Post a Job", href: "/dashboard/employer/jobs/new" }}
            />
          </div>
        ) : (
          <div className="space-y-16">
            {jobs.map((job) => (
              <JobRow
                key={job.job_id}
                job={job}
                isClosed={!job.is_active || new Date(job.expires_at) < new Date()}
                onDelete={jobId => setConfirmDeleteId(jobId)}
                deletingId={deletingId}
                setDeletingId={setDeletingId}
                handleDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function JobRow({
  job,
  isClosed,
  onDelete,
  deletingId,
  setDeletingId,
  handleDelete,
}: {
  job: Job;
  isClosed: boolean;
  onDelete: (jobId: string) => void;
  deletingId: string | null;
  setDeletingId: (id: string | null) => void;
  handleDelete: (jobId: string) => void;
}) {
  return (
    <div className="rounded-card border border-border bg-surface shadow-soft p-32 hover:shadow-card transition-all duration-150 ease-out group">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-8">
            <Badge variant={isClosed ? "destructive" : "default"} className="text-[10px]">
              {isClosed ? "Closed" : "Active"}
            </Badge>
            <span className="font-body text-body-xs text-text-muted">
              {formatJobType(job.job_type)}
            </span>
          </div>

          <h3 className="font-text font-bold text-lg mb-8 truncate group-hover:text-primary transition-colors duration-150 ease-out">
            {job.title}
          </h3>

          <div className="flex flex-wrap gap-16 text-xs text-text-muted">
            <span className="flex items-center gap-2">
              <Icon name="location_on" size="16px" />
              {job.location.city}, {job.location.state}
            </span>
            <span className="flex items-center gap-2">
              <Icon name="work" size="16px" />
              {job.category.name}
            </span>
            {job.salary_range && (
              <span className="flex items-center gap-2">
                <Icon name="attach_money" size="16px" />
                {job.salary_range}
              </span>
            )}
            <span className="flex items-center gap-2">
              <Icon name="schedule" size="16px" />
              Posted {getRelativeTime(job.posted_at)}
            </span>
            {job.expires_at && (
              <span className="text-text-muted-soft">
                Expires {formatDate(job.expires_at)}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={`/dashboard/employer/jobs/${job.job_id}`}
            className="w-9 h-9 rounded-lg border border-border flex items-center justify-center text-text-muted hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors duration-150 ease-out"
          >
            <Icon name="edit" size="20px" />
          </Link>

          <button
            onClick={() => onDelete(job.job_id)}
            disabled={deletingId === job.job_id}
            className="w-9 h-9 rounded-lg border border-border flex items-center justify-center text-text-muted hover:bg-destructive/5 hover:text-destructive transition-colors duration-150 ease-out"
          >
            {deletingId === job.job_id ? (
              <span className="w-3 h-3 border-2 border-destructive border-t-destructive rounded-full animate-spin" />
            ) : (
              <Icon name="delete" size="20px" />
            )}
          </button>

          <Link
            href={`/jobs/${job.job_id}`}
            className="w-9 h-9 rounded-lg border border-border flex items-center justify-center text-text-muted hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors duration-150 ease-out"
          >
            <Icon name="open_in_new" size="20px" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default EmployerJobsPageContent;
