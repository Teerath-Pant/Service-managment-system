import { createFileRoute } from "@tanstack/react-router";
import AdminCustomersTable from "@/components/admin/admin-customers-table";

export const Route = createFileRoute("/_panel/customers")({
  component: AdminCustomersPage,
});

function AdminCustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1f2937]">Customers</h1>
        <p className="mt-1 text-sm sm:text-md text-gray-500">
          View and manage all registered customers on your platform.
        </p>
      </div>
      <AdminCustomersTable />
    </div>
  );
}
