"use client";

import { useAuth } from "@/lib/hooks/use-auth";
import { RoleGuard } from "@/components/auth/role-guard";
import { ApplicationsPageContent } from "@/components/dashboard/applications-page-content";
import { EmployerApplicationsPageContent } from "@/components/employer/employer-applications-page-content";

function ApplicationsRoleContent() {
  const { user } = useAuth();

  if (user?.role === "job_seeker") return <ApplicationsPageContent />;
  if (user?.role === "employer") return <EmployerApplicationsPageContent />;
  return null;
}

export default function ApplicationsPage() {
  return (
    <RoleGuard allowedRoles={["job_seeker", "employer"]}>
      <ApplicationsRoleContent />
    </RoleGuard>
  );
}
