import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, ChevronDown, MapPin, Plus, Trash2, TriangleAlert } from "lucide-react";
import { isInServiceArea, SERVICE_AREA } from "@repo/shared/service-area";
import AddressForm from "@shared/components/address/address-form";
import { rpc } from "@shared/lib/rpc";
import ModalWrapper from "@/components/user/Modal";

// "Where do you want the service?" in the navbar. The chosen address is the
// default one, which the service request uses.
const LocationSwitcher = () => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);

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
      onSuccess: refresh,
    }),
  );

  const close = () => {
    setOpen(false);
    setAdding(false);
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

      <ModalWrapper isOpen={open} onClose={close}>
        {adding ? (
          <div className="w-full max-w-lg">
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
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Where do you need the service?
              </h3>
              <p className="text-xs text-slate-400">
                We serve {SERVICE_AREA.city} only for now.
              </p>
            </div>

            {addresses.length === 0 && (
              <p className="rounded-xl border border-dashed border-slate-200 py-6 text-center text-sm text-slate-400">
                No saved address yet.
              </p>
            )}

            <ul className="space-y-2">
              {addresses.map((a) => {
                const served = isInServiceArea(a);
                const selected = a.id === current?.id;
                return (
                  <li key={a.id} className="flex items-stretch gap-2">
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
                      className={`flex min-w-0 flex-1 items-start gap-3 rounded-xl border p-3 text-left transition ${
                        selected
                          ? "border-[#ff8f00] bg-orange-50/50"
                          : "border-slate-200 hover:border-[#ff8f00]/40"
                      }`}
                    >
                      <MapPin
                        size={18}
                        className={`mt-0.5 shrink-0 ${selected ? "text-[#ff8f00]" : "text-slate-400"}`}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-slate-800 capitalize">
                          {a.label ?? "Home"}
                          <span className="ml-2 text-xs font-medium text-slate-400 normal-case">
                            {a.fullName}
                          </span>
                        </span>
                        <span className="block text-xs text-slate-500">
                          {a.addressLine1}, {a.city}
                        </span>
                        {!served && (
                          <span className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                            <TriangleAlert size={12} /> Outside {SERVICE_AREA.city}: service not available here
                          </span>
                        )}
                      </span>
                      {selected && <Check size={18} className="shrink-0 text-[#ff8f00]" />}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${a.label ?? "Home"} address`}
                      disabled={remove.isPending}
                      onClick={() => {
                        if (window.confirm(`Delete "${a.label ?? "Home"}" address?`)) {
                          remove.mutate({ id: a.id });
                        }
                      }}
                      className="shrink-0 rounded-xl border border-slate-200 px-3 text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                    </button>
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
    </>
  );
};

export default LocationSwitcher;
