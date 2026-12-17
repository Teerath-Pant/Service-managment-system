import { StaffPermission } from "@repo/shared/enums";
import { createFileRoute } from "@tanstack/react-router";
import { StaffReportsView } from "@/components/staff/reports-view";
import { StaffPermissionGuard } from "@/components/staff/shared/permission-guard";

export const Route = createFileRoute("/_panel/reports")({
  component: ReportsPage,
});

function ReportsPage() {
  return (
    <StaffPermissionGuard
      required={[StaffPermission.view_reports]}
      title="Reports Permission Required"
      description="Your account does not currently have the View Reports permission. Ask your franchise owner to enable it."
    >
      <StaffReportsView />
    </StaffPermissionGuard>
  );
}
