import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import { ChevronRight, Edit2, Loader2, Package, Plus } from "lucide-react";
import PackageFormModal from "@/components/admin/package-form-modal";
import type { PackageFormData } from "@/components/admin/package-form-modal";
import Pagination from "@shared/components/pagination";
import { PageHeader } from "@/components/admin/shared/page-header";

const PAGE_SIZE = 10;

interface PackagesTableProps {
  subcategoryId: string;
}

const PackagesTable = ({ subcategoryId }: PackagesTableProps) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<PackageFormData | null>(null);

  const subQuery = useQuery(
    rpc.services.subCategories.get.queryOptions({ input: { id: subcategoryId } }),
  );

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
    <div className="space-y-6">
      <PageHeader
        icon={Package}
        title={subQuery.data?.name ?? "Packages"}
        description="Configure sellable service packages, pricing, duration, and tax rates."
        breadcrumb={
          <>
            <Link to="/categories" className="hover:text-[#ff8c00]">
              Categories
            </Link>
            {subQuery.data && (
              <>
                <ChevronRight className="h-3.5 w-3.5" />
                <Link
                  to="/category/$id"
                  params={{ id: subQuery.data.categoryId }}
                  className="hover:text-[#ff8c00]"
                >
                  Sub-Categories
                </Link>
              </>
            )}
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-slate-700">
              {subQuery.data?.name ?? "Packages"}
            </span>
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setShowModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#e67e00] active:scale-[0.98]"
          >
            <Plus size={14} className="stroke-[2.5]" />
            <span>Add Package</span>
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-nowrap">
                <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Name
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Price
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Duration
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Tax %
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs font-medium text-slate-400"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2
                        size={20}
                        className="animate-spin stroke-2 text-slate-300"
                      />
                      <span>Loading packages…</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && (!data || data.items.length === 0) && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs font-bold tracking-wide text-slate-400"
                  >
                    No registered packages found.
                  </td>
                </tr>
              )}

              {!isLoading &&
                data?.items.map((pkg) => (
                  <tr
                    key={pkg.id}
                    className="transition-colors duration-150 hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-3.5 font-bold text-slate-800">
                      {pkg.name}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="font-bold text-slate-800 tabular-nums">
                        ₹{pkg.discountPrice ?? pkg.basePrice}
                      </span>
                      {pkg.discountPrice !== null && (
                        <span className="ml-1.5 text-xs font-medium text-slate-400 line-through">
                          ₹{pkg.basePrice ?? ""}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                      {pkg.durationMinutes} mins
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                      {pkg.taxPercentage}%
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={toggleMutation.isPending}
                        onClick={() => {
                          toggleMutation.mutate({
                            id: pkg.id,
                            isActive: !pkg.isActive,
                          });
                        }}
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide transition-all ${
                          pkg.isActive
                            ? "border-emerald-200/70 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                        }`}
                      >
                        {pkg.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          aria-label="Edit package"
                          onClick={() => {
                            setEditing(pkg);
                            setShowModal(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-orange-50 hover:text-[#ff8c00]"
                        >
                          <Edit2 size={14} className="stroke-[2.2]" />
                        </button>
                        <Link
                          to="/service/$id"
                          params={{ id: pkg.id }}
                          className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] transition-colors hover:bg-orange-100"
                        >
                          <span>Features &amp; Addons</span>
                          <ChevronRight size={13} className="stroke-[2.5]" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-6 py-3">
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
