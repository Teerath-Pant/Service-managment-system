import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  MapPin,
  Plus,
  ChevronLeft,
  ChevronRight,
  Loader2,
  X,
} from "lucide-react";
import AddressCard from "@shared/components/address/address-card";
import AddressForm from "@shared/components/address/address-form";
import type { AddressFormData } from "@shared/components/address/address-form";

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
    <div className="w-full max-w-7xl mx-auto border-slate-200/80 rounded-3xl overflow-hidden">
      {/* Sleek Structural Header */}
      <div className="sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#ff8f00]/10 border border-[#ff8f00]/20 text-[#ff8f00]">
            <MapPin size={18} className="stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
              My Addresses
            </h3>
            <p className="text-sm font-medium text-slate-400 mt-0.5">
              Manage locations for operations and deliveries
            </p>
          </div>
        </div>

        <button
          onClick={showForm ? closeForm : openCreateForm}
          className={`flex items-center justify-center gap-1.5 text-sm font-bold px-4 py-2 rounded-xl transition-all duration-200 active:scale-[0.98] border ${
            showForm
              ? "text-slate-500 bg-slate-50 border-slate-200 hover:bg-slate-100"
              : "text-white bg-[#ff8f00] border-[#e68000] hover:bg-[#e68000]"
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
      </div>

      {/* Embedded Input Form Wrapper */}
      {showForm && (
        <div className="p-6 border-b bg-white border-slate-100 animate-in fade-in slide-in-from-top-2 duration-200">
          <AddressForm
            initialData={editingAddress ?? undefined}
            onSuccess={closeForm}
            onCancel={closeForm}
          />
        </div>
      )}

      {/* Modern Compact List Content */}
      {!showForm && (
        <div className="divide-y divide-slate-100">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-16 space-y-3">
              <Loader2
                size={24}
                className="animate-spin text-slate-300 stroke-2"
              />
              <p className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                Loading directory...
              </p>
            </div>
          )}

          {!isLoading && data?.items.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
              <div className="p-3 bg-slate-50 rounded-xl text-slate-300 mb-2">
                <MapPin size={22} />
              </div>
              <p className="text-xs font-bold text-slate-400">
                No registered address tracks found.
              </p>
            </div>
          )}

          {/* Clean Vertical Stack */}
          {!isLoading && (
            <div className="mx-auto sm:px-4 py-8">
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {data?.items.map((address) => (
                  <AddressCard key={address.id} address={address} onEdit={openEditForm} />
                ))}
              </div>
            </div>
          )}

          {/* Minimalist Ledger Pagination */}
          {!isLoading && data && data.totalPages > 1 && (
            <div className="px-6 py-4 flex items-center justify-between bg-slate-50/30">
              <button
                onClick={() => {
                  setPage((p) => Math.max(1, p - 1));
                }}
                disabled={page === 1}
                className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900 disabled:opacity-30 border border-slate-200 bg-white px-3 py-1.5 rounded-xl transition disabled:pointer-events-none"
              >
                <ChevronLeft size={14} className="stroke-[2.5]" /> Prev
              </button>

              <span className="text-xs font-semibold text-slate-400">
                Page{" "}
                <span className="text-slate-700 font-bold">{data.page}</span> of{" "}
                <span className="text-slate-700 font-bold">
                  {data.totalPages}
                </span>
              </span>

              <button
                onClick={() => {
                  setPage((p) => Math.min(data.totalPages, p + 1));
                }}
                disabled={page === data.totalPages}
                className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-slate-500 hover:text-slate-900 disabled:opacity-30 border border-slate-200 bg-white px-3 py-1.5 rounded-xl transition disabled:pointer-events-none"
              >
                Next <ChevronRight size={14} className="stroke-[2.5]" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AddressList;
