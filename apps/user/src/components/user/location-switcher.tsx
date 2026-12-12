import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, MapPin, Plus, Trash2, TriangleAlert } from "lucide-react";
import { isInServiceArea, SERVICE_AREA } from "@repo/shared/service-area";
import AddressForm from "@shared/components/address/address-form";
import { rpc } from "@shared/lib/rpc";
import ModalWrapper from "@/components/user/Modal";
import ConfirmDeleteAddressDialog from "@/components/address/confirm-delete-address-dialog";

// "Where do you want the service?" in the navbar. The chosen address is the
// default one, which the service request uses.
const LocationSwitcher = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    id: string;
    label?: string | null;
  } | null>(null);

  const { data, isLoading } = useQuery(
    rpc.addresses.list.queryOptions({ input: { page: 1, pageSize: 50 } }),
  );
  const addresses = data?.items ?? [];
  const current = addresses.find((a) => a.isDefault) ?? addresses[0];

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.addresses.key() });
  };
  const choose = useMutation(
    rpc.addresses.update.mutationOptions({
      meta: { successMessage: "Location updated" },
      onSuccess: async () => {
        await refresh();
        setOpen(false);
      },
    }),
  );

  const remove = useMutation(
    rpc.addresses.delete.mutationOptions({
      meta: { successMessage: "Address deleted" },
      onSuccess: async () => {
        await refresh();
        setPendingDelete(null);
      },
    }),
  );

  const close = () => {
    setOpen(false);
    setAdding(false);
    setPendingDelete(null);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
        aria-label="Change location"
        className="flex min-w-0 max-w-44 sm:max-w-60 items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-left text-[#1f2937] hover:border-[#ff8c00]/60 transition-colors"
      >
        <MapPin className="h-4 w-4 shrink-0 text-[#ff8c00]" />
        <span className="min-w-0 truncate text-xs sm:text-sm font-semibold">
          {isLoading
            ? "…"
            : current
              ? `${current.label ?? "Home"} · ${current.city}`
              : "Add location"}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" />
      </button>

      <ModalWrapper
        isOpen={open}
        onClose={close}
        title={adding ? "Add New Address" : "Where do you need the service?"}
        subtitle={
          adding ? undefined : `We serve ${SERVICE_AREA.city} only for now.`
        }
      >
        {adding ? (
          <div className="w-full [&_form>div:first-child]:hidden">
            <AddressForm
              onSuccess={() => {
                void refresh();
                setAdding(false);
              }}
              onCancel={() => {
                setAdding(false);
              }}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {addresses.length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-sm text-slate-400">
                No saved address yet.
              </p>
            )}

            <ul className="space-y-2.5">
              {addresses.map((a) => {
                const served = isInServiceArea(a);
                const selected = a.id === current?.id;
                return (
                  <li
                    key={a.id}
                    className={`rounded-2xl border p-3 transition ${
                      selected
                        ? "border-[#ff8f00] bg-orange-50/60"
                        : "border-slate-200 bg-white hover:border-[#ff8f00]/40"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        disabled={choose.isPending}
                        onClick={() => {
                          if (selected) {
                            setOpen(false);
                          } else {
                            choose.mutate({ id: a.id, isDefault: true });
                          }
                        }}
                        className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
                      >
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                            selected
                              ? "bg-[#ff8f00] text-white"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <MapPin size={15} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span className="text-sm font-bold text-slate-900 capitalize">
                              {a.label ?? "Home"}
                            </span>
                            <span className="truncate text-xs font-medium text-slate-400">
                              {a.fullName}
                            </span>
                          </span>
                          <span className="mt-0.5 block text-xs leading-relaxed text-slate-600 wrap-break-word">
                            {a.addressLine1}, {a.city}
                          </span>
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-1">
                        {selected && (
                          <span
                            aria-label="Selected"
                            className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-100 text-[#e68000]"
                          >
                            <Check size={15} />
                          </span>
                        )}
                        <button
                          type="button"
                          aria-label={`Delete ${a.label ?? "Home"} address`}
                          disabled={remove.isPending}
                          onClick={() => {
                            remove.reset();
                            setPendingDelete({ id: a.id, label: a.label });
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-400 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {!served && (
                      <p className="mt-2.5 flex items-center gap-1.5 rounded-xl bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-800">
                        <TriangleAlert size={13} className="shrink-0" />
                        <span>
                          Outside {SERVICE_AREA.city}: service not available here
                        </span>
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>

            {choose.isError && (
              <p className="text-xs font-semibold text-red-600">
                {choose.error.message}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                setAdding(true);
              }}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#ff8f00] py-2.5 text-sm font-bold text-[#e68000] hover:bg-orange-50"
            >
              <Plus size={16} /> Add new address
            </button>
          </div>
        )}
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
    </>
  );
};

export default LocationSwitcher;
