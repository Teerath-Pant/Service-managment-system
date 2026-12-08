import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import { Edit2, ChevronRight, Plus, Loader2 } from "lucide-react";
import AddSubcategoryModal from "@/components/admin/add-subcategory-modal";
import type { SubCategoryFormData } from "@/components/admin/add-subcategory-modal";
import Pagination from "@shared/components/pagination";

const PAGE_SIZE = 10;

interface SubcategoriesTableProps {
  categoryId: string;
}

const SubcategoriesTable = ({ categoryId }: SubcategoriesTableProps) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<SubCategoryFormData | null>(null);

  const listQuery = rpc.services.subCategories.list.queryOptions({
    input: { page, pageSize: PAGE_SIZE, category: { id: categoryId } },
  });
  const { data, isLoading } = useQuery(listQuery);

  const toggleMutation = useMutation(
    rpc.services.subCategories.update.mutationOptions({
      meta: { successMessage: "Status updated" },

      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.services.subCategories.list.queryKey({ input: {} }),
        });
      },
    }),
  );

  return (
    <div className="w-full overflow-hidden md:p-2 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="px-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Sub-Categories
            </h2>
            <p className="text-sm sm:text-md font-medium text-slate-400 mt-0.5">
              Manage taxonomy nodes under this category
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
          <span>Add Sub-Category</span>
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
                  Slug
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Description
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
                    colSpan={5}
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
                    colSpan={5}
                    className="py-12 text-center text-xs text-slate-400 font-bold tracking-wide"
                  >
                    No registered sub-categories found.
                  </td>
                </tr>
              )}

              {!isLoading &&
                data?.items.map((sub) => (
                  <tr
                    key={sub.id}
                    className="hover:bg-slate-50/40 transition-colors duration-150"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {sub.name}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-400">
                      /{sub.slug}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-500 max-w-xs truncate">
                      {sub.description ?? "—"}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        disabled={toggleMutation.isPending}
                        onClick={() => {
                          toggleMutation.mutate({
                            id: sub.id,
                            isActive: !sub.isActive,
                          });
                        }}
                        className={`text-[9px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wide border transition-all ${
                          sub.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                            : "bg-slate-50 text-slate-400 border-slate-200"
                        }`}
                      >
                        {sub.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-3">
                        <button
                        aria-label="Edit"
                          onClick={() => {
                            setEditing(sub);
                            setShowModal(true);
                          }}
                          className="text-slate-400 hover:text-[#ff8f00] hover:bg-amber-50 p-1.5 rounded-lg transition-colors duration-150"
                        >
                          <Edit2 size={13} className="stroke-[2.2]" />
                        </button>
                        <Link
                          to="/subcategory/$id"
                          params={{ id: sub.id }}
                          className="flex items-center gap-0.5 text-[11px] font-black uppercase tracking-wider text-[#ff8f00] hover:text-[#e68000] bg-amber-500/5 hover:bg-[#ff8f00]/10 px-2.5 py-1.5 rounded-lg transition-all"
                        >
                          <span>Packages</span>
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
        <AddSubcategoryModal
          categoryId={categoryId}
          initialData={editing ?? undefined}
          onClose={() => {
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

export default SubcategoriesTable;
