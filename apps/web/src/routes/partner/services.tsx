import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import ApprovalNotice from "@/components/partner/services/approval-notice";
import AddPartnerServiceForm from "@/components/partner/services/add-partner-service-form";
import PartnerServicesList from "@/components/partner/services/partner-services-list";

export const Route = createFileRoute("/partner/services")({
  component: PartnerServicesPage,
});

function PartnerServicesPage() {
  const [showAddModal, setShowAddModal] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50/50 py-6 sm:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between px-4">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">My Services</h1>
          <button
            onClick={() => {setShowAddModal(true)}}
            className="flex items-center gap-1.5 text-sm font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] px-4 py-2.5 rounded-xl transition-all shadow-sm active:scale-[0.98]"
          >
            <Plus size={16} /> Add Service
          </button>
        </div>

        <ApprovalNotice />

        <PartnerServicesList />
      </div>

      <AddPartnerServiceForm isOpen={showAddModal} onClose={() =>{ setShowAddModal(false)}} />
    </div>
  );
}

export default PartnerServicesPage;