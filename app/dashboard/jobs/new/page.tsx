"use client";

import { useRouter } from "next/navigation";
import { RoleGuard } from "@/components/auth/role-guard";
import { AppShell } from "@/components/layout/app-shell";
import { JobForm } from "@/components/employer/job-form";

function NewJobContent() {
  const router = useRouter();

  return (
    <AppShell>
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
