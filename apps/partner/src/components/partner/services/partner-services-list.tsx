import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Layers, Loader2, Plus, Trash2 } from "lucide-react";
import Pagination from "@shared/components/pagination";
import ConfirmDialog from "@/components/confirm-dialog";

const PAGE_SIZE = 10;

type PartnerServicesListProps = {
  onAddService?: () => void;
};

const PartnerServicesList = ({ onAddService }: PartnerServicesListProps) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [pendingRemoveId, setPendingRemoveId] = useState<string | null>(null);

  const listQuery = rpc.partners.services.list.queryOptions({
    input: { page, pageSize: PAGE_SIZE },
  });
  const { data, isLoading } = useQuery(listQuery);

  const { data: packagesData } = useQuery(
    rpc.services.packages.list.queryOptions({
      input: { page: 1, pageSize: 100 },
    }),
  );
  const packageNameMap = new Map(
    packagesData?.items.map((p) => [p.id, p.name]),
  );

  const invalidate = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.partners.services.list.queryKey({ input: {} }),
    });
  };

  const toggleMutation = useMutation(
    rpc.partners.services.toggleActive.mutationOptions({
      meta: { successMessage: "Status updated!" },
      onSuccess: invalidate,
    }),
  );

  const removeMutation = useMutation(
    rpc.partners.services.remove.mutationOptions({
      meta: { successMessage: "Service removed" },
      onSuccess: () => {
        void invalidate();
        setPendingRemoveId(null);
      },
    }),
  );

  const pendingService = data?.items.find((s) => s.id === pendingRemoveId);

  if (!isLoading && (!data || data.items.length === 0)) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
          <Layers size={22} />
        </div>
        <p className="text-sm font-bold text-slate-800">No services added yet</p>
        <p className="mt-1 max-w-xs text-xs font-medium text-slate-400">
          Add service packages from the catalog so customers can discover and
          book you.
        </p>
        {onAddService !== undefined && (
          <button
            type="button"
            onClick={onAddService}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e67e00]"
          >
            <Plus size={14} />
            <span>Add First Service</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="w-full overflow-x-auto">
        <table className="w-full border-collapse whitespace-nowrap text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70">
              <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Package
              </th>
              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Price
              </th>
              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Status
              </th>
              <th className="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {isLoading && (
              <tr>
                <td
                  colSpan={4}
                  className="py-12 text-center text-xs font-medium text-slate-400"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Loader2
                      size={20}
                      className="animate-spin stroke-2 text-slate-300"
                    />
                    <span>Loading services…</span>
                  </div>
                </td>
              </tr>
            )}

            {!isLoading &&
              data?.items.map((service) => (
                <tr
                  key={service.id}
                  className="transition-colors duration-150 hover:bg-slate-50/60"
                >
                  <td className="px-5 py-3.5 font-bold text-slate-800">
                    {packageNameMap.get(service.packageId) ?? "Unknown package"}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-600">
                    {service.customPrice !== null && service.customPrice !== ""
                      ? `₹${service.customPrice}`
                      : "Default price"}
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => {
                        toggleMutation.mutate({
                          id: service.id,
                          isActive: !service.isActive,
                        });
                      }}
                      disabled={toggleMutation.isPending}
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide transition-all ${
                        service.isActive
                          ? "border-emerald-200/70 bg-emerald-50 text-emerald-700"
                          : "border-slate-200 bg-slate-100 text-slate-500"
                      }`}
                    >
                      {service.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        aria-label="Remove service"
                        onClick={() => {
                          setPendingRemoveId(service.id);
                        }}
                        className="rounded-lg p-1.5 text-rose-500 transition hover:bg-rose-50"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {data && (
        <div className="border-t border-slate-100 px-5 py-3">
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            pageSize={PAGE_SIZE}
            totalItems={data.total}
            itemsCount={data.items.length}
            onPageChange={setPage}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={pendingRemoveId !== null}
        title="Remove this service?"
        message={
          pendingService
            ? `"${packageNameMap.get(pendingService.packageId) ?? "This service"}" will be removed from your profile. This can't be undone.`
            : ""
        }
        confirmLabel="Remove"
        isDangerous
        isLoading={removeMutation.isPending}
        onConfirm={() => {
          if (pendingRemoveId !== null) {
            removeMutation.mutate({ id: pendingRemoveId });
          }
        }}
        onCancel={() => {
          setPendingRemoveId(null);
        }}
      />
    </div>
  );
};

export default PartnerServicesList;
