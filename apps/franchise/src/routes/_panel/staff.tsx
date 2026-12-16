import { createFileRoute } from "@tanstack/react-router";
import { StaffView } from "@/components/staff/staff-view";

export const Route = createFileRoute("/_panel/staff")({
  component: FranchiseStaffPage,
});

function FranchiseStaffPage() {
  return <StaffView />;
}
