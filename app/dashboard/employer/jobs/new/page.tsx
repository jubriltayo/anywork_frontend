"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/use-auth";
import { AppShell } from "@/components/layout/app-shell";
import { JobForm } from "@/components/employer/job-form";

export default function NewJobPage() {
  const router = useRouter();
  const { requireAuth, user } = useAuth();

  useEffect(() => {
    if (!requireAuth()) return;
    if (user && user.role !== "employer") router.push("/dashboard");
  }, [requireAuth, user, router]);

  return (
    <AppShell role="employer">
      <JobForm onSuccess={() => router.push("/dashboard/employer/jobs")} />
    </AppShell>
  );
}
