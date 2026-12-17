"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/lib/hooks/use-auth";
import { JobSeekerService } from "@/lib/services/job-seeker";
import { EmployerService } from "@/lib/services/employer";
import type { JobSeeker, Employer } from "@/lib/types/api";
import { EmployerDashboardContent } from "@/components/employer/employer-dashboard-content";
import { JobSeekerDashboardContent } from "@/components/job-seeker/job-seeker-dashboard-content";
import { AppShell } from "@/components/layout/app-shell";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Icon } from "@/components/ui/icon";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

export function DashboardContent() {
  const { user, requireAuth } = useAuth();
  const [profile, setProfile] = useState<JobSeeker | Employer | null>(null);
  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    try {
      if (user.role === "job_seeker") {
        const profileRes = await JobSeekerService.getProfile(user.user_id);
        setProfile(profileRes);
      } else if (user.role === "employer") {
        const profileRes = await EmployerService.getProfile(user.user_id);
        setProfile(profileRes);
      }
    } catch (err) {
      console.error("Failed to load dashboard data:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!requireAuth()) return;
    loadDashboardData();
  }, [requireAuth, loadDashboardData]);

  if (loading || !user) {
    return (
      <AppShell role={user?.role === "employer" ? "employer" : "job_seeker"}>
        <div role="status" aria-live="polite" className="flex flex-col gap-32">
          <div className="flex flex-col gap-8">
            <Skeleton className="h-[38px] w-[260px] max-w-full" />
            <Skeleton className="h-[22px] w-[420px] max-w-full" />
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-16">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[124px] rounded-lg" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-24">
            <Skeleton className="lg:col-span-8 h-[320px] rounded-lg" />
            <Skeleton className="lg:col-span-4 h-[320px] rounded-lg" />
          </div>
          <span className="sr-only">Loading your dashboard…</span>
        </div>
      </AppShell>
    );
  }

  if (user.role === "admin") {
    return (
      <>
        <Navbar />
        <main className="flex-1 bg-bg px-16 py-48 lg:px-24">
          <div className="mx-auto flex max-w-[560px] flex-col items-center rounded-card border border-border bg-surface p-32 text-center shadow-soft">
            <div className="mb-16 flex h-[56px] w-[56px] items-center justify-center rounded-full bg-primary-subtle text-on-primary-subtle">
              <Icon name="bar_chart" size={28} />
            </div>
            <h1 className="font-headline text-headline-sm text-text">
              Admin dashboard
            </h1>
            <p className="mt-8 font-body text-body-md text-text-muted">
              Administrative tools are not available in this workspace yet.
            </p>
            <Button asChild className="mt-24">
              <Link href="/">Back to Anywork</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      {user.role === "job_seeker" && (
        <JobSeekerDashboardContent
          initialProfile={profile as JobSeeker | null}
        />
      )}
      {user.role === "employer" && (
        <EmployerDashboardContent initialProfile={profile as Employer | null} />
      )}
    </>
  );
}

export default DashboardContent;
