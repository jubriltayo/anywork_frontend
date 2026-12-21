import { RoleGuard } from "@/components/auth/role-guard";
import { EmployerJobsPageContent } from "@/components/employer/employer-jobs-page-content";

export default function JobsPage() {
  return (
    <RoleGuard allowedRoles={["employer"]}>
      <EmployerJobsPageContent />
    </RoleGuard>
  );
}
