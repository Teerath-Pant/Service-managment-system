import { StaffPermission } from "@repo/shared/enums";
import { createFileRoute } from "@tanstack/react-router";
import { FranchiseServicesView } from "@/components/staff/franchise-services-view";
import { StaffPermissionGuard } from "@/components/staff/shared/permission-guard";

export const Route = createFileRoute("/_panel/services")({
  component: ServicesPage,
});

function ServicesPage() {
  return (
    <StaffPermissionGuard
      required={[StaffPermission.manage_franchise_services]}
      title="Services Permission Required"
      description="Your account does not currently have the Services & Pricing permission. Ask your franchise owner to enable it."
    >
      <FranchiseServicesView />
    </StaffPermissionGuard>
  );
}

