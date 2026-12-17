"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { EmployerService } from "@/lib/services/employer";
import type { Job } from "@/lib/types/api";
import { AppShell } from "@/components/layout/app-shell";
import { JobForm } from "@/components/employer/job-form";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";

export function EditJobPageContent() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;
  const { requireAuth, user } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && user.role !== "employer") router.push("/dashboard");
  }, [user, router]);

  const loadJob = useCallback(async () => {
    if (!requireAuth()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await EmployerService.getJobById(jobId);
      setJob(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load this job");
    } finally {
      setLoading(false);
    }
  }, [jobId, requireAuth]);

  useEffect(() => {
    loadJob();
  }, [loadJob]);

  if (loading) {
    return (
      <AppShell role="employer">
        <div
          role="status"
          aria-live="polite"
          className="mx-auto flex max-w-3xl flex-col gap-24"
        >
          <Skeleton className="h-[44px] w-[160px] rounded-control" />
          <div className="flex flex-col gap-8">
            <Skeleton className="h-[38px] w-[220px] max-w-full" />
            <Skeleton className="h-[22px] w-[360px] max-w-full" />
          </div>
          <Skeleton className="h-[420px] rounded-lg" />
          <span className="sr-only">Loading job details…</span>
        </div>
      </AppShell>
    );
  }

  if (error || !job) {
    return (
      <AppShell role="employer">
        <div className="mx-auto max-w-3xl">
          <ErrorState
            title="Unable to load this job"
            description={error ?? "This job may have been deleted."}
            onRetry={loadJob}
            action={{
              label: "Back to my jobs",
              href: "/dashboard/employer/jobs",
            }}
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell role="employer">
      <JobForm
        job={job}
        onSuccess={() => router.push("/dashboard/employer/jobs")}
      />
    </AppShell>
  );
}

export default EditJobPageContent;
