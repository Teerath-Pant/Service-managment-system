import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Plus,
  X,
} from "lucide-react";
import AddressCard from "@shared/components/address/address-card";
import AddressForm from "@shared/components/address/address-form";
import type { AddressFormData } from "@shared/components/address/address-form";
import noDataAnim from "@/assets/lottie/no-data.lottie";
import { LottieEmptyState } from "@/components/partner/shared/lottie-state";
import { PartnerPageHeader } from "@/components/partner/shared/page-header";

const PAGE_SIZE = 10;

const AddressList = () => {
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressFormData | null>(
    null,
  );

  const listQuery = rpc.addresses.list.queryOptions({
    input: { page, pageSize: PAGE_SIZE },
  });
  const { data, isLoading } = useQuery(listQuery);

  const openCreateForm = () => {
    setEditingAddress(null);
    setShowForm(true);
  };

  const openEditForm = (address: AddressFormData) => {
    setEditingAddress(address);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingAddress(null);
  };

  return (
    <div className="space-y-6">
      <PartnerPageHeader
        icon={MapPin}
        title="My Addresses"
        description="Manage saved locations for your partner operations."
        actions={
          <button
            type="button"
            onClick={showForm ? closeForm : openCreateForm}
            className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-4 py-2.5 text-xs font-bold transition-all active:scale-[0.98] ${
              showForm
                ? "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                : "border-[#e68000] bg-[#ff8f00] text-white shadow-xs hover:bg-[#e68000]"
            }`}
          >
            {showForm ? (
              <>
                <X size={14} className="stroke-[2.5]" />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Plus size={14} className="stroke-[2.5]" />
                <span>Add Address</span>
              </>
            )}
          </button>
        }
      />

      {showForm && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] animate-in fade-in slide-in-from-top-2 duration-200">
          <AddressForm
            initialData={editingAddress ?? undefined}
            onSuccess={closeForm}
            onCancel={closeForm}
          />
        </div>
      )}

      {!showForm && (
        <>
          {isLoading && (
            <div className="flex flex-col items-center justify-center space-y-3 rounded-2xl border border-slate-200/80 bg-white py-16">
              <Loader2
                size={24}
                className="animate-spin stroke-2 text-slate-300"
              />
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Loading addresses…
              </p>
            </div>
          )}

          {!isLoading && data?.items.length === 0 && (
            <LottieEmptyState
              animationData={noDataAnim}
              title="No saved addresses yet"
              description="Add an operational address to keep your partner profile complete."
              action={
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e67e00]"
                >
                  <Plus size={14} />
                  <span>Add First Address</span>
                </button>
              }
            />
          )}

          {!isLoading && data !== undefined && data.items.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {data.items.map((address) => (
                <AddressCard
                  key={address.id}
                  address={address}
                  onEdit={openEditForm}
                />
              ))}
            </div>
          )}

          {!isLoading && data && data.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-6 py-3">
              <button
                type="button"
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                }}
                disabled={page === 1}
                className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 transition hover:text-slate-900 disabled:pointer-events-none disabled:opacity-30"
              >
                <ChevronLeft size={14} className="stroke-[2.5]" /> Prev
              </button>

              <span className="text-xs font-semibold text-slate-400">
                Page{" "}
                <span className="font-bold text-slate-700">{data.page}</span> of{" "}
                <span className="font-bold text-slate-700">
                  {data.totalPages}
                </span>
              </span>

              <button
                type="button"
                onClick={() => {
                  setPage((p) => Math.min(data.totalPages, p + 1));
                }}
                disabled={page === data.totalPages}
                className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 transition hover:text-slate-900 disabled:pointer-events-none disabled:opacity-30"
              >
                Next <ChevronRight size={14} className="stroke-[2.5]" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AddressList;
