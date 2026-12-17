import { StaffPermission } from "@repo/shared/enums";
import { createFileRoute } from "@tanstack/react-router";
import BannersManager from "@/components/staff/banners-manager";
import { StaffPermissionGuard } from "@/components/staff/shared/permission-guard";

export const Route = createFileRoute("/_panel/banners")({
  component: BannersPage,
});

function BannersPage() {
  return (
    <StaffPermissionGuard
      required={[StaffPermission.manage_banners]}
      title="Banners Permission Required"
      description="Your account does not currently have the Manage Banners permission. Ask your franchise owner to enable it."
    >
      <BannersManager />
    </StaffPermissionGuard>
  );
}
