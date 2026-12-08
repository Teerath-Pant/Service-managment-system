import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import { Edit2, ChevronRight, Plus, Loader2 } from "lucide-react";
import PackageFormModal from "@/components/admin/package-form-modal";
import type { PackageFormData } from "@/components/admin/package-form-modal";
import Pagination from "@shared/components/pagination";

const PAGE_SIZE = 10;

interface PackagesTableProps {
  subcategoryId: string;
}

const PackagesTable = ({ subcategoryId }: PackagesTableProps) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<PackageFormData | null>(null);

  const listQuery = rpc.services.packages.list.queryOptions({
    input: { page, pageSize: PAGE_SIZE, subCategory: { id: subcategoryId } },
  });
  const { data, isLoading } = useQuery(listQuery);

  const toggleMutation = useMutation(
    rpc.services.packages.update.mutationOptions({
      meta: { successMessage: "Status updated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.services.packages.list.queryKey({ input: {} }),
        });
      },
    }),
  );

  return (
    <div className="w-full overflow-hidden md:p-2 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Packages
            </h2>
            <p className="text-sm sm:text-md font-medium text-slate-400 mt-0.5">
              Configure sellable service packages for this sub-category
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setEditing(null);
            setShowModal(true);
          }}
          className="flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] border border-[#e68000] active:scale-[0.98] px-4 py-2.5 rounded-xl transition-all duration-200 shadow-sm"
        >
          <Plus size={14} className="stroke-[2.5]" />
          <span>Add Package</span>
        </button>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.01)]">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/40 border-b border-slate-100 text-nowrap">
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Name
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Price
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Duration
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Tax %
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
                    colSpan={6}
                    className="py-12 text-center text-xs text-slate-400 font-medium"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2
                        size={20}
                        className="animate-spin text-slate-300 stroke-2"
                      />
                      <span>Synchronizing ledger entries...</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && (!data || data.items.length === 0) && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs text-slate-400 font-bold tracking-wide"
                  >
                    No registered packages found.
                  </td>
                </tr>
              )}

              {!isLoading &&
                data?.items.map((pkg) => (
                  <tr
                    key={pkg.id}
                    className="hover:bg-slate-50/40 transition-colors duration-150"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {pkg.name}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-800 font-bold">
                        ₹{pkg.discountPrice ?? pkg.basePrice}
                      </span>
                      {pkg.discountPrice !== null && (
                        <span className="line-through text-slate-400 text-xs ml-1.5 font-medium">
                          ₹{pkg.basePrice ?? ""}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-600">
                      {pkg.durationMinutes} mins
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-600">
                      {pkg.taxPercentage}%
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        disabled={toggleMutation.isPending}
                        onClick={() => {
                          toggleMutation.mutate({
                            id: pkg.id,
                            isActive: !pkg.isActive,
                          });
                        }}
                        className={`text-[9px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wide border transition-all ${
                          pkg.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                            : "bg-slate-50 text-slate-400 border-slate-200"
                        }`}
                      >
                        {pkg.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          aria-label="Edit package"
                          onClick={() => {
                            setEditing(pkg);
                            setShowModal(true);
                          }}
                          className="text-slate-400 hover:text-[#ff8f00] hover:bg-amber-50 p-1.5 rounded-lg transition-colors duration-150"
                        >
                          <Edit2 size={13} className="stroke-[2.2]" />
                        </button>
                        <Link
                          to="/service/$id"
                          params={{ id: pkg.id }}
                          className="flex items-center gap-0.5 text-[11px] font-black uppercase tracking-wider text-[#ff8f00] hover:text-[#e68000] bg-amber-500/5 hover:bg-[#ff8f00]/10 px-2.5 py-1.5 rounded-lg transition-all"
                        >
                          <span>Details</span>
                          <ChevronRight size={12} className="stroke-[2.5]" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="py-2 px-4 rounded-b-2xl">
          <Pagination
            page={data?.page ?? page}
            totalPages={data?.totalPages ?? 1}
            pageSize={PAGE_SIZE}
            totalItems={data?.total ?? 0}
            itemsCount={data?.items.length ?? 0}
            onPageChange={setPage}
          />
        </div>
      </div>

      {showModal && (
        <PackageFormModal
          subcategoryId={subcategoryId}
          initialData={editing ?? undefined}
          onClose={() => {
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

export default PackagesTable;
