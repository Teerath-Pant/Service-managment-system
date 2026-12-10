import { createFileRoute } from "@tanstack/react-router";
import { Briefcase } from "lucide-react";
import AdminPartnersTable from "@/components/admin/admin-partners-table";
import { PageHeader } from "@/components/admin/shared/page-header";

export const Route = createFileRoute("/_panel/providers")({
  component: AdminProvidersPage,
});

function AdminProvidersPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        icon={Briefcase}
        title="Service Partners"
        description="Approve onboarding requests, verify KYC documents, and manage platform commission."
      />
      <AdminPartnersTable />
    </div>
  );
}
