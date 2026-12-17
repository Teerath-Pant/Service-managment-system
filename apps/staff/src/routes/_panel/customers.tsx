import { createFileRoute } from "@tanstack/react-router";
import CustomersTable from "@/components/staff/customers-table";

export const Route = createFileRoute("/_panel/customers")({
  component: StaffCustomersPage,
});

function StaffCustomersPage() {
  return <CustomersTable />;
}
