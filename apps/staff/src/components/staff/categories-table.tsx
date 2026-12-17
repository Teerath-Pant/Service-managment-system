import type { ServiceCategoryOutput } from "@repo/schemas/service-category";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
  Edit2,
  FolderOpen,
  ImageOff,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import AddCategoryModal from "./add-category-modal";
import { ConfirmDeleteDialog } from "./shared/confirm-delete-dialog";
import { PageHeader } from "./shared/page-header";

export default function CategoriesTable() {
  const [modalTarget, setModalTarget] = useState<
    "add" | ServiceCategoryOutput | null
  >(null);
  const [deleteTarget, setDeleteTarget] =
    useState<ServiceCategoryOutput | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery(
    rpc.services.categories.list.queryOptions({
      input: { page: 1, pageSize: 50 },
    }),
  );

  const categories = data?.items ?? [];

  const toggleStatusMutation = useMutation(
    rpc.services.categories.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.services.categories.key(),
        });
        setTogglingId(null);
      },
      onError: () => {
        setTogglingId(null);
      },
    }),
  );

  const deleteMutation = useMutation(
    rpc.services.categories.delete.mutationOptions({
      meta: { successMessage: "Category deleted" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.services.categories.key(),
        });
        setDeleteTarget(null);
        setDeleteError(null);
      },
      onError: (err) => {
        setDeleteError(
          err instanceof Error ? err.message : "Failed to delete category",
        );
      },
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Categories"
        description="Configure top-level service taxonomy, display order, and active status."
        icon={FolderOpen}
        badge={
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
            {categories.length}{" "}
            {categories.length === 1 ? "category" : "categories"}
          </span>
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setModalTarget("add");
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition hover:bg-[#e67e00]"
          >
            <Plus size={16} /> Add Category
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-3.5">Image</th>
                <th className="px-6 py-3.5">Name</th>
                <th className="px-6 py-3.5">Slug</th>
                <th className="px-6 py-3.5">Sort Order</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
                    <span className="text-xs font-medium">
                      Loading categories...
                    </span>
                  </td>
                </tr>
              )}
              {!isLoading && categories.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-sm font-medium text-slate-400"
                  >
                    No categories yet. Add one above to get started.
                  </td>
                </tr>
              )}
              {!isLoading &&
                categories.map((cat) => (
                  <tr
                    key={cat.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-4">
                      {cat.image ? (
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200/80 bg-slate-50 object-cover shadow-xs sm:h-20 sm:w-20"
                        />
                      ) : (
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-slate-300 sm:h-20 sm:w-20">
                          <ImageOff size={18} />
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-bold text-slate-800">
                        {cat.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      /{cat.slug}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-700">
                      #{cat.sortOrder}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={cat.isActive}
                        aria-label={`Toggle ${cat.name} status`}
                        disabled={togglingId === cat.id}
                        onClick={() => {
                          setTogglingId(cat.id);
                          toggleStatusMutation.mutate({
                            id: cat.id,
                            isActive: !cat.isActive,
                          });
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                          cat.isActive ? "bg-emerald-500" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                            cat.isActive ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Link
                          to="/category/$id"
                          params={{ id: cat.id }}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-orange-50 hover:text-[#ff8c00]"
                        >
                          Sub-categories <ChevronRight size={14} />
                        </Link>
                        <button
                          type="button"
                          aria-label={`Edit ${cat.name}`}
                          onClick={() => {
                            setModalTarget(cat);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${cat.name}`}
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(cat);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalTarget !== null && (
        <AddCategoryModal
          initial={modalTarget === "add" ? null : modalTarget}
          onClose={() => {
            setModalTarget(null);
          }}
        />
      )}

      {deleteTarget !== null && (
        <ConfirmDeleteDialog
          title={`Delete "${deleteTarget.name}"?`}
          description="All sub-categories and packages under this category will be deleted. Deletion is refused if any booking already references them."
          pending={deleteMutation.isPending}
          error={deleteError}
          onConfirm={() => {
            deleteMutation.mutate({ id: deleteTarget.id });
          }}
          onClose={() => {
            setDeleteTarget(null);
            setDeleteError(null);
          }}
        />
      )}
    </div>
  );
}
