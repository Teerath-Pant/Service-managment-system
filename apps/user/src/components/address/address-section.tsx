import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { MapPin, Plus } from "lucide-react";
import ModalWrapper from "@/components/user/Modal";
import AddressCard from "@shared/components/address/address-card";
import AddressForm from "@shared/components/address/address-form";
import type { AddressFormData } from "@shared/components/address/address-form";

const PAGE_SIZE = 10;

const AddressSection = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressFormData | null>(
    null,
  );

  const listQuery = rpc.addresses.list.queryOptions({
    input: { page, pageSize: PAGE_SIZE },
  });
  const { data, isLoading } = useQuery(listQuery);

  const remove = useMutation(
    rpc.addresses.delete.mutationOptions({
      meta: { successMessage: "Address deleted" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpc.addresses.key() });
        // Deleting the last address on a page leaves it empty.
        if (data?.items.length === 1) setPage((p) => Math.max(1, p - 1));
      },
    }),
  );

  const confirmDelete = (address: AddressFormData) => {
    if (
      window.confirm(
        `Delete "${address.label ?? "Home"}" address? Your past bookings are not affected.`,
      )
    ) {
      remove.mutate({ id: address.id });
    }
  };

  const openCreateForm = () => {
    setEditingAddress(null);
    setShowModal(true);
  };

  const openEditForm = (address: AddressFormData) => {
    setEditingAddress(address);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingAddress(null);
  };

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-50 pb-3">
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <MapPin size={16} className="text-[#ff8f00]" /> My Addresses
        </h3>
        <button
          onClick={openCreateForm}
          className="flex items-center gap-1 text-xs font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 px-3 py-1.5 rounded-lg transition"
        >
          <Plus size={14} /> Add
        </button>
      </div>

      {isLoading && (
        <p className="text-xs text-slate-400">Loading addresses...</p>
      )}

      {!isLoading && data?.items.length === 0 && (
        <div className="text-center py-6 border-2 border-dashed border-slate-100 rounded-xl">
          <p className="text-xs text-slate-400 font-medium mb-2">
            No addresses added yet
          </p>
          <button
            onClick={openCreateForm}
            className="text-xs font-semibold text-[#ff8f00] hover:underline"
          >
            + Add Address
          </button>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-3">
        {data?.items.map((address) => (
          <AddressCard
            key={address.id}
            address={address}
            onEdit={openEditForm}
            onDelete={confirmDelete}
          />
        ))}
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 border-t border-slate-50">
          <button
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
            }}
            disabled={page === 1}
            className="text-xs font-semibold text-slate-500 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-xs text-slate-400">
            Page {data.page} of {data.totalPages}
          </span>
          <button
            onClick={() => {
              setPage((p) => Math.min(data.totalPages, p + 1));
            }}
            disabled={page === data.totalPages}
            className="text-xs font-semibold text-slate-500 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
      <ModalWrapper isOpen={showModal} onClose={closeModal}>
        <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto">
          <AddressForm
            initialData={editingAddress ?? undefined}
            onSuccess={closeModal}
            onCancel={closeModal}
          />
        </div>
      </ModalWrapper>
    </div>
  );
};

export default AddressSection;
