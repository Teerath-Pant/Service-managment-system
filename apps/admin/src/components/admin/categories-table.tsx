import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import {
  ChevronRight,
  Edit2,
  Loader2,
  Plus,
  Shapes,
  Trash2,
} from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/admin/shared/confirm-delete-dialog";
import AddCategoryModal from "@/components/admin/add-category-modal";
import type { CategoryFormData } from "@/components/admin/add-category-modal";
import Pagination from "@shared/components/pagination";
import { PageHeader } from "@/components/admin/shared/page-header";

const PAGE_SIZE = 10;

const CategoriesTable = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<CategoryFormData | null>(null);

  const listQuery = rpc.services.categories.list.queryOptions({
    input: { page, pageSize: PAGE_SIZE },
  });
  const { data, isLoading } = useQuery(listQuery);

  const toggleMutation = useMutation(
    rpc.services.categories.update.mutationOptions({
      meta: { successMessage: "Status updated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.services.categories.list.queryKey({ input: {} }),
        });
      },
    }),
  );

  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(
    null,
  );
  const deleteMutation = useMutation(
    rpc.services.categories.delete.mutationOptions({
      meta: { successMessage: "Category deleted" },
      onSuccess: async () => {
        setDeleting(null);
        await queryClient.invalidateQueries({
          queryKey: rpc.services.key(),
        });
      },
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Shapes}
        title="Service Categories"
        description="Configure top-level service taxonomy, display order, and active status."
        badge={
          data !== undefined && (
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
              {data.total} categories
            </span>
          )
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
            <span>Add Category</span>
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-nowrap">
                <th className="w-16 px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Icon
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Name
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Slug
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Sort Order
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
                      <span>Loading categories…</span>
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
                    No registered categories found.
                  </td>
                </tr>
              )}

              {!isLoading &&
                data?.items.map((cat) => (
                  <tr
                    key={cat.id}
                    className="transition-colors duration-150 hover:bg-slate-50/60"
                  >
                    <td className="select-none px-6 py-3.5 text-lg">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/70 bg-slate-50">
                        {cat.icon ?? "📦"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-800">
                      {cat.name}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-400">
                      /{cat.slug}
                    </td>
                    <td className="px-4 py-3.5 pl-8 text-xs font-bold text-slate-600">
                      #{cat.sortOrder}
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={toggleMutation.isPending}
                        onClick={() => {
                          toggleMutation.mutate({
                            id: cat.id,
                            isActive: !cat.isActive,
                          });
                        }}
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide transition-all ${
                          cat.isActive
                            ? "border-emerald-200/70 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                        }`}
                      >
                        {cat.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          aria-label="Edit category"
                          onClick={() => {
                            setEditing(cat);
                            setShowModal(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-orange-50 hover:text-[#ff8c00]"
                        >
                          <Edit2 size={14} className="stroke-[2.2]" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete category"
                          onClick={() => {
                            deleteMutation.reset();
                            setDeleting({ id: cat.id, name: cat.name });
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={14} className="stroke-[2.2]" />
                        </button>
                        <Link
                          to="/category/$id"
                          params={{ id: cat.id }}
                          className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] transition-colors hover:bg-orange-100"
                        >
                          <span>Sub-categories</span>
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

      {deleting !== null && (
        <ConfirmDeleteDialog
          title={`Delete "${deleting.name}"?`}
          description="Its sub-categories and packages are deleted too. This can't be undone. A category with bookings can't be deleted; turn it inactive instead."
          pending={deleteMutation.isPending}
          error={deleteMutation.isError ? deleteMutation.error.message : null}
          onConfirm={() => {
            deleteMutation.mutate({ id: deleting.id });
          }}
          onClose={() => {
            setDeleting(null);
          }}
        />
      )}

      {showModal && (
        <AddCategoryModal
          initialData={editing ?? undefined}
          onClose={() => {
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
};

export default CategoriesTable;
