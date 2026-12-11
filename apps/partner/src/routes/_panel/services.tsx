import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Layers, Plus } from "lucide-react";
import ApprovalNotice from "@/components/partner/services/approval-notice";
import AddPartnerServiceForm from "@/components/partner/services/add-partner-service-form";
import PartnerServicesList from "@/components/partner/services/partner-services-list";
import { PartnerPageHeader } from "@/components/partner/shared/page-header";

export const Route = createFileRoute("/_panel/services")({
  component: PartnerServicesPage,
});

function PartnerServicesPage() {
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <div className="space-y-6">
      <PartnerPageHeader
        icon={Layers}
        title="My Services"
        description="Configure the service packages you offer and set custom pricing."
        actions={
          <button
            type="button"
            onClick={() => {
              setShowAddModal(true);
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#e67e00] active:scale-[0.98]"
          >
            <Plus size={15} />
            <span>Add Service</span>
          </button>
        }
      />

      <ApprovalNotice />

      <PartnerServicesList
        onAddService={() => {
          setShowAddModal(true);
        }}
      />

      <AddPartnerServiceForm
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
        }}
      />
    </div>
  );
}

export default PartnerServicesPage;
