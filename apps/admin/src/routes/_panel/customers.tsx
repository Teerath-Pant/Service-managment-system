import { createFileRoute } from "@tanstack/react-router";
import { Users } from "lucide-react";
import AdminCustomersTable from "@/components/admin/admin-customers-table";
import { PageHeader } from "@/components/admin/shared/page-header";

export const Route = createFileRoute("/_panel/customers")({
  component: AdminCustomersPage,
});

function AdminCustomersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Users}
        title="Customers"
        description="View registered customer profiles, contact details, and address readiness."
      />
      <AdminCustomersTable />
    </div>
  );
}
