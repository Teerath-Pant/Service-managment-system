import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@/lib/rpc";
import { Trash2, Loader2 } from "lucide-react";
import Pagination from "@/components/admin/shared/pagination";
import ConfirmDialog from "@/components/confirm-dialog";

const PAGE_SIZE = 10;

const PartnerServicesList = () => {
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

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm space-y-4">
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/40 border-b border-slate-100 text-nowrap">
              <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Package
              </th>
              <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Price
              </th>
              <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Status
              </th>
              <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 text-sm">
            {isLoading && (
              <tr>
                <td
                  colSpan={4}
                  className="py-12 text-center text-xs text-slate-400 font-medium"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Loader2
                      size={20}
                      className="animate-spin text-slate-300 stroke-2"
                    />
                    <span>Loading services...</span>
                  </div>
                </td>
              </tr>
            )}

            {!isLoading && (!data || data.items.length === 0) && (
              <tr>
                <td
                  colSpan={4}
                  className="py-12 text-center text-xs text-slate-400 font-bold tracking-wide"
                >
                  No services added yet.
                </td>
              </tr>
            )}

            {!isLoading &&
              data?.items.map((service) => (
                <tr
                  key={service.id}
                  className="hover:bg-slate-50/40 transition-colors duration-150 text-nowrap"
                >
                  <td className="py-3.5 px-4 font-bold text-slate-800">
                    {packageNameMap.get(service.packageId) ?? "Unknown package"}
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono text-slate-500">
                    {service.customPrice !== null && service.customPrice !== ""
                      ? `₹${service.customPrice}`
                      : "Default price"}
                  </td>
                  <td className="py-3.5 px-4">
                    <button
                      onClick={() => {
                        toggleMutation.mutate({
                          id: service.id,
                          isActive: !service.isActive,
                        });
                      }}
                      disabled={toggleMutation.isPending}
                      className={`text-[9px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wide border transition-all ${
                        service.isActive
                          ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                          : "bg-slate-50 text-slate-400 border-slate-200"
                      }`}
                    >
                      {service.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end">
                      <button
                        aria-label="delete"
                        onClick={() => {
                          setPendingRemoveId(service.id);
                        }}
                        className="text-rose-500 hover:bg-rose-50 p-1.5 rounded-lg transition"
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
        <div className="pb-5 px-5">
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
