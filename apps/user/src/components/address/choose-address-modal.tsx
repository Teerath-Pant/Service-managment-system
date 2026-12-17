import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  ChevronRight,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import AddressForm from "@shared/components/address/address-form";
import { rpc } from "@shared/lib/rpc";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import ConfirmDeleteAddressDialog from "@/components/address/confirm-delete-address-dialog";
import { useServedPostalCodes } from "@/hooks/use-served-postal-codes";

export interface SelectableAddress {
  id: string;
  label: string | null;
  fullName: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  latitude: string | number;
  longitude: string | number;
  isDefault: boolean;
}

interface ChooseAddressButtonProps {
  selectedAddress: SelectableAddress | null;
  onClick: () => void;
}

/** Button + summary box used inside booking checkout (and anywhere an address needs picking). */
export const ChooseAddressButton = ({
  selectedAddress,
  onClick,
}: ChooseAddressButtonProps) => {
  if (selectedAddress) {
    return (
      <div className="flex items-start justify-between gap-3 rounded-xl border border-[#ff8f00]/50 bg-orange-50/40 p-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff8f00] text-white">
            <MapPin size={15} />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 wrap-break-words">
              {selectedAddress.label ?? "Home"} — {selectedAddress.fullName}
            </p>
            <p className="mt-0.5 text-xs font-medium text-slate-600 wrap-break-words">
              {selectedAddress.addressLine1}, {selectedAddress.city},{" "}
              {selectedAddress.state} {selectedAddress.postalCode}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClick}
          className="shrink-0 rounded-lg border border-[#ff8f00]/50 bg-white px-3 py-1.5 text-xs font-bold text-[#e67300] transition hover:bg-orange-50 cursor-pointer"
        >
          Choose Your Address
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-dashed border-[#ff8f00] bg-orange-50/40 px-4 py-3 text-left transition hover:bg-orange-50 cursor-pointer"
    >
      <span className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff8f00]/15 text-[#e67300]">
          <MapPin size={16} />
        </span>
        <span>
          <span className="block text-sm font-bold text-slate-900">
            Choose Your Address
          </span>
          <span className="block text-xs text-slate-600">
            Pick from your saved addresses or add a new one
          </span>
        </span>
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-[#e67300]" />
    </button>
  );
};

interface ChooseAddressModalProps {
  open: boolean;
  selectedId?: string | null;
  title?: string;
  subtitle?: string;
  confirmLabel?: string;
  isConfirming?: boolean;
  errorMessage?: string | null;
  onConfirm: (address: SelectableAddress) => void;
  onClose: () => void;
}

const ChooseAddressModal = ({
  open,
  selectedId = null,
  title = "Choose Your Address",
  subtitle = "Select a saved address or add a new one.",
  confirmLabel = "Confirm",
  isConfirming = false,
  errorMessage = null,
  onConfirm,
  onClose,
}: ChooseAddressModalProps) => {
  const queryClient = useQueryClient();
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    label?: string | null;
  } | null>(null);

  const remove = useMutation(
    rpc.addresses.delete.mutationOptions({
      meta: { successMessage: "Address deleted" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpc.addresses.key() });
        setPendingDelete(null);
      },
    }),
  );

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !isConfirming) {
            onClose();
          }
        }}
      >
        {open && (
          <ChooseAddressDialogBody
            selectedId={selectedId}
            title={title}
            subtitle={subtitle}
            confirmLabel={confirmLabel}
            isConfirming={isConfirming}
            errorMessage={errorMessage}
            isDeleting={remove.isPending}
            onRequestDelete={(addr) => {
              remove.reset();
              setPendingDelete({ id: addr.id, label: addr.label });
            }}
            onConfirm={onConfirm}
            onClose={onClose}
          />
        )}
      </Dialog>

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
    </>
  );
};

interface ChooseAddressDialogBodyProps {
  selectedId: string | null;
  title: string;
  subtitle: string;
  confirmLabel: string;
  isConfirming: boolean;
  errorMessage: string | null;
  isDeleting: boolean;
  onRequestDelete: (address: SelectableAddress) => void;
  onConfirm: (address: SelectableAddress) => void;
  onClose: () => void;
}

const ChooseAddressDialogBody = ({
  selectedId,
  title,
  subtitle,
  confirmLabel,
  isConfirming,
  errorMessage,
  isDeleting,
  onRequestDelete,
  onConfirm,
  onClose,
}: ChooseAddressDialogBodyProps) => {
  const queryClient = useQueryClient();
  const [pickedId, setPickedId] = useState<string | null>(selectedId);
  const [adding, setAdding] = useState(false);

  const { data, isLoading } = useQuery(
    rpc.addresses.list.queryOptions({ input: { page: 1, pageSize: 50 } }),
  );
  const addresses: SelectableAddress[] = data?.items ?? [];
  const { isServed } = useServedPostalCodes(addresses);

  const pickedAddress =
    addresses.find((a) => a.id === pickedId) ?? null;

  return (
    <DialogContent
      className={`w-[calc(100%-2rem)] ${
        adding ? "sm:max-w-3xl lg:max-w-4xl" : "sm:max-w-2xl"
      } max-h-[88vh] overflow-y-auto overflow-x-hidden rounded-2xl p-4 sm:p-6`}
    >
      {adding ? (
        <div className="w-full [&_form>div:first-child]:hidden">
          <DialogHeader className="mb-3">
            <DialogTitle className="text-slate-900 font-extrabold">
              Add New Address
            </DialogTitle>
          </DialogHeader>
          <AddressForm
            onSuccess={() => {
              void queryClient.invalidateQueries({
                queryKey: rpc.addresses.key(),
              });
              setAdding(false);
            }}
            onCancel={() => {
              setAdding(false);
            }}
          />
        </div>
      ) : (
        <div className="space-y-4">
          <DialogHeader>
            <DialogTitle className="text-slate-900 font-extrabold">
              {title}
            </DialogTitle>
            <DialogDescription className="text-slate-500 text-sm">
              {subtitle}
            </DialogDescription>
          </DialogHeader>

          {isLoading && (
            <div className="flex items-center justify-center gap-2 py-8 text-slate-500 text-sm">
              <Loader2 size={16} className="animate-spin text-[#ff8f00]" />
              Loading saved addresses...
            </div>
          )}

          {!isLoading && addresses.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-200 py-8 text-center">
              <MapPin className="mx-auto h-6 w-6 text-slate-300" />
              <p className="mt-2 text-sm font-semibold text-slate-600">
                No saved addresses yet.
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Add your first address to continue.
              </p>
            </div>
          )}

          {!isLoading && addresses.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
              {addresses.map((address) => {
                const served = isServed(address);
                const selected = address.id === pickedAddress?.id;
                return (
                  <div
                    key={address.id}
                    className={`rounded-2xl border p-3.5 transition ${
                      selected
                        ? "border-[#ff8f00] bg-orange-50/70 ring-1 ring-[#ff8f00]/30"
                        : "border-slate-200 bg-white hover:border-[#ff8f00]/50"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPickedId(address.id);
                        }}
                        className="flex min-w-0 flex-1 items-start gap-2.5 text-left cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                            selected
                              ? "bg-[#ff8f00] text-white"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {selected ? <Check size={15} /> : <MapPin size={15} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-bold text-slate-900 capitalize">
                              {address.label ?? "Home"}
                            </span>
                            {address.isDefault && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                                Default
                              </span>
                            )}
                          </span>
                          <span className="block text-xs font-semibold text-slate-700 mt-0.5 truncate">
                            {address.fullName}
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-slate-600 wrap-break-words">
                            {address.addressLine1}, {address.city},{" "}
                            {address.state} {address.postalCode}
                          </span>
                        </span>
                      </button>

                      <button
                        type="button"
                        aria-label={`Delete ${address.label ?? "Home"} address`}
                        disabled={isDeleting}
                        onClick={() => {
                          onRequestDelete(address);
                        }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50 cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {!served && (
                      <p className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800">
                        <TriangleAlert size={13} className="shrink-0" />
                        <span>
                          Service is not available for pincode {address.postalCode} yet
                        </span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {errorMessage !== null && errorMessage !== "" && (
            <p className="text-xs font-semibold text-red-600">{errorMessage}</p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={() => {
                setAdding(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#ff8f00] px-4 py-2 text-xs font-bold text-[#e68000] transition hover:bg-orange-50 cursor-pointer"
            >
              <Plus size={15} /> Add new address
            </button>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isConfirming}
                className="rounded-xl px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={pickedAddress === null || isConfirming}
                onClick={() => {
                  if (pickedAddress !== null) {
                    onConfirm(pickedAddress);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8f00] hover:bg-[#e68000] px-5 py-2 text-xs font-bold text-white shadow-sm transition disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                {isConfirming && <Loader2 size={13} className="animate-spin" />}
                <span>{confirmLabel}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </DialogContent>
  );
};

export default ChooseAddressModal;
