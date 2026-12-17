import type { ServiceSubCategoryOutput } from "@repo/schemas/service-sub-category";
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
import AddSubCategoryModal from "./add-subcategory-modal";
import { ConfirmDeleteDialog } from "./shared/confirm-delete-dialog";
import { PageHeader } from "./shared/page-header";

function PriceCells({ subCategoryId }: { subCategoryId: string }) {
  const { data } = useQuery(
    rpc.services.packages.list.queryOptions({
      input: { subCategory: { id: subCategoryId }, page: 1, pageSize: 20 },
    }),
  );

  const items = data?.items ?? [];
  if (items.length === 0) {
    return (
      <>
        <td className="px-6 py-4 text-xs text-slate-400">No packages</td>
        <td className="px-6 py-4 text-xs text-slate-400">—</td>
      </>
    );
  }

  const prices = items.map((p) => Number(p.discountPrice ?? p.basePrice));
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const label =
    minPrice === maxPrice
      ? `₹${minPrice.toLocaleString("en-IN")}`
      : `₹${minPrice.toLocaleString("en-IN")} – ₹${maxPrice.toLocaleString("en-IN")}`;

  return (
    <>
      <td className="px-6 py-4 text-xs font-bold text-slate-700">
        {items.length} {items.length === 1 ? "package" : "packages"}
      </td>
      <td className="px-6 py-4 font-mono text-xs font-bold text-emerald-700">
        {label}
      </td>
    </>
  );
}

export default function SubCategoriesTable({
  categoryId,
}: {
  categoryId: string;
}) {
  const [modalTarget, setModalTarget] = useState<
    "add" | ServiceSubCategoryOutput | null
  >(null);
  const [deleteTarget, setDeleteTarget] =
    useState<ServiceSubCategoryOutput | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const categoryQuery = useQuery(
    rpc.services.categories.get.queryOptions({ input: { id: categoryId } }),
  );

  const subCategoriesQuery = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: { category: { id: categoryId }, page: 1, pageSize: 50 },
    }),
  );

  const subCategories = subCategoriesQuery.data?.items ?? [];

  const toggleStatusMutation = useMutation(
    rpc.services.subCategories.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.services.subCategories.key(),
        });
        setTogglingId(null);
      },
      onError: () => {
        setTogglingId(null);
      },
    }),
  );

  const deleteMutation = useMutation(
    rpc.services.subCategories.delete.mutationOptions({
      meta: { successMessage: "Sub-category deleted" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.services.subCategories.key(),
        });
        setDeleteTarget(null);
        setDeleteError(null);
      },
      onError: (err) => {
        setDeleteError(
          err instanceof Error ? err.message : "Failed to delete sub-category",
        );
      },
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={categoryQuery.data?.name ?? "Sub-categories"}
        description="Manage sub-categories and pricing tiers for this category."
        icon={FolderOpen}
        breadcrumb={
          <>
            <Link to="/categories" className="hover:text-[#ff8c00]">
              Categories
            </Link>
            <ChevronRight size={13} />
            <span className="text-slate-600">
              {categoryQuery.data?.name ?? "Sub-categories"}
            </span>
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setModalTarget("add");
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition hover:bg-[#e67e00]"
          >
            <Plus size={16} /> Add Sub-category
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-3.5">Sub-category</th>
                <th className="px-6 py-3.5">Slug</th>
                <th className="px-6 py-3.5">Packages</th>
                <th className="px-6 py-3.5">Price Range</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {subCategoriesQuery.isLoading && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
                    <span className="text-xs font-medium">
                      Loading sub-categories...
                    </span>
                  </td>
                </tr>
              )}
              {!subCategoriesQuery.isLoading && subCategories.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-sm font-medium text-slate-400"
                  >
                    No sub-categories yet. Add one above to get started.
                  </td>
                </tr>
              )}
              {!subCategoriesQuery.isLoading &&
                subCategories.map((sub) => (
                  <tr
                    key={sub.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        {sub.image ? (
                          <img
                            src={sub.image}
                            alt={sub.name}
                            className="h-14 w-14 shrink-0 rounded-xl border border-slate-200/80 object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-slate-300">
                            <ImageOff size={16} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-800">
                            {sub.name}
                          </p>
                          {sub.description && (
                            <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-400">
                              {sub.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      /{sub.slug}
                    </td>
                    <PriceCells subCategoryId={sub.id} />
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={sub.isActive}
                        aria-label={`Toggle ${sub.name} status`}
                        disabled={togglingId === sub.id}
                        onClick={() => {
                          setTogglingId(sub.id);
                          toggleStatusMutation.mutate({
                            id: sub.id,
                            isActive: !sub.isActive,
                          });
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                          sub.isActive ? "bg-emerald-500" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                            sub.isActive ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Link
                          to="/subcategory/$id"
                          params={{ id: sub.id }}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-orange-50 hover:text-[#ff8c00]"
                        >
                          Packages <ChevronRight size={14} />
                        </Link>
                        <button
                          type="button"
                          aria-label={`Edit ${sub.name}`}
                          onClick={() => {
                            setModalTarget(sub);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${sub.name}`}
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(sub);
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
        <AddSubCategoryModal
          categoryId={categoryId}
          initial={modalTarget === "add" ? null : modalTarget}
          onClose={() => {
            setModalTarget(null);
          }}
        />
      )}

      {deleteTarget !== null && (
        <ConfirmDeleteDialog
          title={`Delete "${deleteTarget.name}"?`}
          description="All packages under this sub-category will be deleted. Deletion is refused if any booking already references them."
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
