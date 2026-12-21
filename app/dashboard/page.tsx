import { RoleGuard } from "@/components/auth/role-guard";
import { DashboardContent } from "@/components/dashboard/dashboard-content";

export default function DashboardPage() {
  return (
    <RoleGuard allowedRoles={["job_seeker", "employer", "admin"]}>
      <DashboardContent />
    </RoleGuard>
  );
}
 