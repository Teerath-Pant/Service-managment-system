import { createFileRoute } from "@tanstack/react-router";
import { Briefcase } from "lucide-react";
import AdminPartnersTable from "@/components/admin/admin-partners-table";
import AreaRequestsSection from "@/components/admin/users/area-requests-section";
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
        description="Approve work-area changes, verify KYC documents, and manage platform commission."
      />
      <AreaRequestsSection />
      <AdminPartnersTable />
    </div>
  );
}
