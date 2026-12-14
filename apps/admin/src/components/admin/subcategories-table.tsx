import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import {
  ChevronRight,
  Edit2,
  FolderTree,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/admin/shared/confirm-delete-dialog";
import AddSubcategoryModal from "@/components/admin/add-subcategory-modal";
import type { SubCategoryFormData } from "@/components/admin/add-subcategory-modal";
import Pagination from "@shared/components/pagination";
import { PageHeader } from "@/components/admin/shared/page-header";

const PAGE_SIZE = 10;

const headCell =
  "px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400";

/**
 * Price columns of a sub-category row. Reads the same package the edit form
 * shows (the query is shared with it), so both always agree.
 */
const PriceCells = ({ subCategoryId }: { subCategoryId: string }) => {
  const { data, isLoading } = useQuery(
    rpc.services.packages.list.queryOptions({
      input: { page: 1, pageSize: 100, subCategory: { id: subCategoryId } },
    }),
  );
  const pkg = data?.items[0];

  if (pkg === undefined) {
    return (
      <td
        colSpan={4}
        className="px-4 py-3.5 text-xs font-medium text-slate-400"
      >
        {isLoading ? "Loading…" : "No price set"}
      </td>
    );
  }

  return (
    <>
      <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
        {pkg.durationMinutes} min
      </td>
      <td className="px-4 py-3.5 text-xs font-bold text-slate-800">
        ₹{pkg.basePrice}
      </td>
      <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
        {pkg.discountPrice === null ? "—" : `₹${pkg.discountPrice}`}
      </td>
      <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
        {pkg.taxPercentage}%
      </td>
    </>
  );
};

interface SubcategoriesTableProps {
  categoryId: string;
}

const SubcategoriesTable = ({ categoryId }: SubcategoriesTableProps) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<SubCategoryFormData | null>(null);

  const categoryQuery = useQuery(
    rpc.services.categories.get.queryOptions({ input: { id: categoryId } }),
  );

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

  const [deleting, setDeleting] = useState<{ id: string; name: string } | null>(
    null,
  );
  const deleteMutation = useMutation(
    rpc.services.subCategories.delete.mutationOptions({
      meta: { successMessage: "Sub-category deleted" },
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
        icon={FolderTree}
        title={categoryQuery.data?.name ?? "Sub-Categories"}
        description="Manage sub-categories and drill down into sellable service packages."
        breadcrumb={
          <>
            <Link to="/categories" className="hover:text-[#ff8c00]">
              Categories
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-slate-700">
              {categoryQuery.data?.name ?? "Sub-Categories"}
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
            <span>Add Sub-Category</span>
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
                  Slug
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Description
                </th>
                <th className={headCell}>Duration</th>
                <th className={headCell}>Base price</th>
                <th className={headCell}>Discount price</th>
                <th className={headCell}>GST (incl.)</th>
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
                    colSpan={9}
                    className="py-12 text-center text-xs font-medium text-slate-400"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2
                        size={20}
                        className="animate-spin stroke-2 text-slate-300"
                      />
                      <span>Loading sub-categories…</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && (!data || data.items.length === 0) && (
                <tr>
                  <td
                    colSpan={9}
                    className="py-12 text-center text-xs font-bold tracking-wide text-slate-400"
                  >
                    No registered sub-categories found.
                  </td>
                </tr>
              )}

              {!isLoading &&
                data?.items.map((sub) => (
                  <tr
                    key={sub.id}
                    className="transition-colors duration-150 hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-3.5 font-bold text-slate-800">
                      {sub.name}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-400">
                      /{sub.slug}
                    </td>
                    <td className="max-w-xs truncate px-4 py-3.5 text-xs font-medium text-slate-500">
                      {sub.description ?? "—"}
                    </td>
                    <PriceCells subCategoryId={sub.id} />
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={toggleMutation.isPending}
                        onClick={() => {
                          toggleMutation.mutate({
                            id: sub.id,
                            isActive: !sub.isActive,
                          });
                        }}
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide transition-all ${
                          sub.isActive
                            ? "border-emerald-200/70 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                        }`}
                      >
                        {sub.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          aria-label="Edit sub-category"
                          onClick={() => {
                            setEditing(sub);
                            setShowModal(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-orange-50 hover:text-[#ff8c00]"
                        >
                          <Edit2 size={14} className="stroke-[2.2]" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete sub-category"
                          onClick={() => {
                            deleteMutation.reset();
                            setDeleting({ id: sub.id, name: sub.name });
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={14} className="stroke-[2.2]" />
                        </button>
                        <Link
                          to="/subcategory/$id"
                          params={{ id: sub.id }}
                          className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] transition-colors hover:bg-orange-100"
                        >
                          <span>Packages</span>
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
          description="Its packages are deleted too. This can't be undone. A sub-category with bookings can't be deleted; turn it inactive instead."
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
