import { RoleGuard } from "@/components/auth/role-guard";
import { EditJobPageContent } from "@/components/employer/edit-job-page";

export default function EditJobPage() {
  return (
    <RoleGuard allowedRoles={["employer"]}>
      <EditJobPageContent />
    </RoleGuard>
  );
}
