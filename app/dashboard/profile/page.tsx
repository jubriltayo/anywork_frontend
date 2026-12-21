"use client";

import { useAuth } from "@/lib/hooks/use-auth";
import { RoleGuard } from "@/components/auth/role-guard";
import { JobSeekerProfilePageContent } from "@/components/job-seeker/job-seeker-profile-page-content";
import { EmployerProfilePageContent } from "@/components/employer/employer-profile-page-content";

function ProfileRoleContent() {
  const { user } = useAuth();

  if (user?.role === "job_seeker") return <JobSeekerProfilePageContent />;
  if (user?.role === "employer") return <EmployerProfilePageContent />;
  return null;
}

export default function ProfilePage() {
  return (
    <RoleGuard allowedRoles={["job_seeker", "employer"]}>
      <ProfileRoleContent />
    </RoleGuard>
  );
}
