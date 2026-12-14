import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  Briefcase,
  Edit2,
  Home,
  Loader2,
  MapPin,
  Phone,
  Plus,
  Trash2,
} from "lucide-react";
import ModalWrapper from "@/components/user/Modal";
import AddressForm from "@shared/components/address/address-form";
import type { AddressFormData } from "@shared/components/address/address-form";
import ConfirmDeleteAddressDialog from "@/components/address/confirm-delete-address-dialog";

const PAGE_SIZE = 10;

const formatAddressLine = (address: AddressFormData): string => {
  const parts = [
    address.addressLine1,
    address.addressLine2,
    address.landmark !== null && address.landmark.trim() !== ""
      ? `Near ${address.landmark.trim()}`
      : null,
    address.city,
    address.state,
    address.postalCode,
  ];
  return parts
    .filter((part): part is string => part !== null && part.trim() !== "")
    .map((part) => part.trim())
    .join(", ");
};

const AddressLabelIcon = ({ label }: { label: string | null }) => {
  const normalized = label?.trim().toLowerCase() ?? "";
  if (normalized === "work" || normalized === "office") {
    return <Briefcase size={16} />;
  }
  if (normalized === "home" || normalized === "") {
    return <Home size={16} />;
  }
  return <MapPin size={16} />;
};

const AddressSection = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressFormData | null>(
    null,
  );
  const [pendingDelete, setPendingDelete] = useState<AddressFormData | null>(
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
        if (data?.items.length === 1) {
          setPage((p) => Math.max(1, p - 1));
        }
        setPendingDelete(null);
      },
    }),
  );

  const confirmDelete = (address: AddressFormData) => {
    remove.reset();
    setPendingDelete(address);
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

  const addresses = data?.items ?? [];

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-100">
            <MapPin size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                My Addresses
              </h3>
              {data !== undefined && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                  {data.total}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400">
              Saved locations for quick doorstep service booking
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-orange-500/15 transition hover:bg-[#e67300] active:scale-[0.98]"
        >
          <Plus size={15} /> Add Address
        </button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center gap-2 py-10 text-xs font-medium text-slate-400">
          <Loader2 size={16} className="animate-spin text-[#ff8c00]" />
          Loading addresses...
        </div>
      )}

      {!isLoading && addresses.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-10 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-100">
            <MapPin size={22} />
          </div>
          <p className="text-sm font-bold text-slate-800">
            No addresses saved yet
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Add your home or work address to book professionals faster.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#ff8c00] ring-1 ring-orange-200 transition hover:bg-orange-50"
          >
            <Plus size={14} /> Add your first address
          </button>
        </div>
      )}

      {!isLoading && addresses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((address) => {
            const labelText =
              address.label !== null && address.label.trim() !== ""
                ? address.label
                : "Home";
            return (
              <div
                key={address.id}
                className={`group relative flex flex-col justify-between rounded-2xl border p-4 sm:p-5 transition ${
                  address.isDefault
                    ? "border-[#ff8c00]/50 bg-orange-50/25 shadow-xs"
                    : "border-slate-200/80 bg-white hover:border-slate-300 hover:shadow-xs"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        address.isDefault
                          ? "bg-[#ff8c00] text-white shadow-xs"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <AddressLabelIcon label={address.label} />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm sm:text-base font-bold text-slate-900 capitalize truncate">
                          {labelText}
                        </h4>
                        {address.isDefault && (
                          <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#d96b00]">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-slate-700 truncate">
                        {address.fullName}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        openEditForm(address);
                      }}
                      aria-label={`Edit ${labelText} address`}
                      title="Edit Address"
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#ff8c00]"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        confirmDelete(address);
                      }}
                      aria-label={`Delete ${labelText} address`}
                      title="Delete Address"
                      className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="mt-3.5 space-y-2 border-t border-slate-100/90 pt-3">
                  <p className="text-xs sm:text-[13px] leading-relaxed text-slate-600 wrap-break-word">
                    {formatAddressLine(address)}
                  </p>
                  <p className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100/80 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                    <Phone size={11} className="text-slate-400" />
                    {address.phone}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {data !== undefined && data.totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              setPage((p) => Math.max(1, p - 1));
            }}
            disabled={page === 1}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
          >
            Prev
          </button>
          <span className="text-xs font-medium text-slate-400">
            Page {data.page} of {data.totalPages}
          </span>
          <button
            type="button"
            onClick={() => {
              setPage((p) => Math.min(data.totalPages, p + 1));
            }}
            disabled={page === data.totalPages}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <ModalWrapper
        isOpen={showModal}
        onClose={closeModal}
        title={editingAddress === null ? "Add New Address" : "Edit Address"}
        maxWidthClass="max-w-3xl lg:max-w-4xl"
      >
        <div className="[&_form>div:first-child]:hidden">
          <AddressForm
            initialData={editingAddress ?? undefined}
            onSuccess={closeModal}
            onCancel={closeModal}
          />
        </div>
      </ModalWrapper>

      <ConfirmDeleteAddressDialog
        open={pendingDelete !== null}
        label={pendingDelete?.label}
        isPending={remove.isPending}
        errorMessage={remove.isError ? remove.error.message : null}
        onConfirm={() => {
          if (pendingDelete !== null) {
            remove.mutate({ id: pendingDelete.id });
          }
        }}
        onClose={() => {
          remove.reset();
          setPendingDelete(null);
        }}
      />
    </section>
  );
};

export default AddressSection;
