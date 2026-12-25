"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RoleGuard } from "@/components/auth/role-guard";
import { AppShell } from "@/components/layout/app-shell";
import { JobForm } from "@/components/employer/job-form";
import { ProfileOnboardingPrompt } from "@/components/profile/profile-onboarding-prompt";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Icon } from "@/components/ui/icon";
import { useAuth } from "@/lib/hooks/use-auth";
import { EmployerService } from "@/lib/services/employer";
import type { Employer } from "@/lib/types/api";
import { getEmployerProfileCompletion } from "@/lib/profile-completeness";

function NewJobContent() {
  const router = useRouter();
  const { requireAuth, user } = useAuth();
  const [profile, setProfile] = useState<Employer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    if (!requireAuth() || !user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await EmployerService.getProfile(user.user_id);
      setProfile(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load your company profile"
      );
    } finally {
      setLoading(false);
    }
  }, [requireAuth, user]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const displayName =
    profile?.company_name || user?.email?.split("@")[0] || "Employer";

  if (loading) {
    return (
      <AppShell displayName={displayName}>
        <div role="status" aria-live="polite" className="flex flex-col gap-24">
          <div className="flex flex-col gap-8">
            <Skeleton className="h-[38px] w-[260px] max-w-full" />
            <Skeleton className="h-[22px] w-[420px] max-w-full" />
          </div>
          <Skeleton className="h-[360px] rounded-lg" />
          <span className="sr-only">Loading your company profile…</span>
        </div>
      </AppShell>
    );
  }

  if (error) {
    return (
      <AppShell displayName={displayName}>
        <ErrorState
          title="Unable to load your company profile"
          description={error}
          onRetry={loadProfile}
          action={{ label: "Back to dashboard", href: "/dashboard" }}
        />
      </AppShell>
    );
  }

  const profileCompletion = getEmployerProfileCompletion(profile);

  if (!profileCompletion.isComplete) {
    return (
      <AppShell displayName={displayName}>
        <div className="mx-auto flex max-w-3xl flex-col gap-24">
          <Link
            href="/dashboard/jobs"
            className="inline-flex min-h-[44px] items-center gap-8 self-start rounded-control font-label text-label-lg text-text-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 transition-colors duration-150 ease-out"
          >
            <Icon name="arrow_back" size={18} />
            Back to my jobs
          </Link>
          <ProfileOnboardingPrompt
            role="employer"
            completion={profileCompletion}
            title="Complete your company profile to post a job"
            description="Finish setting up your company profile before publishing a role so candidates know who they are applying to."
            actionLabel="Complete company profile"
          />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell displayName={displayName}>
      <JobForm onSuccess={() => router.push("/dashboard/jobs")} />
    </AppShell>
  );
}

export default function NewJobPage() {
  return (
    <RoleGuard allowedRoles={["employer"]}>
      <NewJobContent />
    </RoleGuard>
  );
}
