import { createFileRoute } from "@tanstack/react-router";
import PartnersTable from "@/components/staff/partners-table";

export const Route = createFileRoute("/_panel/partners")({
  component: StaffPartnersPage,
});

function StaffPartnersPage() {
  return <PartnersTable />;
}
