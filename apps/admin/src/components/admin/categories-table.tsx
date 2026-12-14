import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import {
  ChevronRight,
  Edit2,
  LayoutGrid,
  List,
  Plus,
  Shapes,
  Trash2,
} from "lucide-react";
import { ConfirmDeleteDialog } from "@/components/admin/shared/confirm-delete-dialog";
import AddCategoryModal from "@/components/admin/add-category-modal";
import type { CategoryFormData } from "@/components/admin/add-category-modal";
import Pagination from "@shared/components/pagination";
import { PageHeader } from "@/components/admin/shared/page-header";

const PAGE_SIZE = 12;

interface CategoryItem extends CategoryFormData {
  slug: string;
}

const CategoryThumbnail = ({
  cat,
  sizeClass,
  iconSizeClass,
}: {
  cat: CategoryItem;
  sizeClass: string;
  iconSizeClass: string;
}) => {
  const hasImage = cat.image !== null && cat.image !== "";
  const fallbackIcon =
    cat.icon !== null && cat.icon !== "" ? cat.icon : "📦";

  return (
    <div
      className={`relative flex shrink-0 aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/80 ${sizeClass} ${
        cat.isActive ? "" : "opacity-65 grayscale-25"
      }`}
    >
      {hasImage ? (
        <img
          src={cat.image ?? ""}
          alt={cat.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      ) : (
        <span className={`select-none ${iconSizeClass}`}>{fallbackIcon}</span>
      )}
    </div>
  );
};

const StatusSwitch = ({
  cat,
  disabled,
  onToggle,
}: {
  cat: CategoryItem;
  disabled: boolean;
  onToggle: (cat: CategoryItem) => void;
}) => (
  <div className="inline-flex shrink-0 items-center gap-2">
    <button
      type="button"
      role="switch"
      aria-checked={cat.isActive}
      aria-label={`Toggle ${cat.name} status`}
      disabled={disabled}
      onClick={() => {
        onToggle(cat);
      }}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-orange-500/30 disabled:cursor-not-allowed disabled:opacity-60 ${
        cat.isActive ? "bg-emerald-500" : "bg-slate-300"
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition duration-200 ${
          cat.isActive ? "translate-x-4" : "translate-x-0"
        }`}
      />
    </button>
    <span
      className={`text-[11px] font-semibold ${
        cat.isActive ? "text-emerald-700" : "text-slate-400"
      }`}
    >
      {cat.isActive ? "Active" : "Inactive"}
    </span>
  </div>
);

const CategoryCard = ({
  cat,
  isTogglePending,
  onToggle,
  onEdit,
  onDelete,
}: {
  cat: CategoryItem;
  isTogglePending: boolean;
  onToggle: (cat: CategoryItem) => void;
  onEdit: (cat: CategoryItem) => void;
  onDelete: (cat: CategoryItem) => void;
}) => (
  <div className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:border-orange-200/80 hover:shadow-[0_10px_28px_rgba(15,23,42,0.07)]">
    <div className="flex items-start gap-3.5 p-4 sm:gap-4 sm:p-5">
      <CategoryThumbnail
        cat={cat}
        sizeClass="h-20 w-20 sm:h-24 sm:w-24 md:h-28 md:w-28"
        iconSizeClass="text-3xl sm:text-4xl"
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
            #{cat.sortOrder}
          </span>
          <StatusSwitch
            cat={cat}
            disabled={isTogglePending}
            onToggle={onToggle}
          />
        </div>

        <h3
          className="mt-2.5 line-clamp-2 text-[15px] font-bold leading-snug text-slate-900"
          title={cat.name}
        >
          {cat.name}
        </h3>
        <p
          className="mt-1 truncate font-mono text-xs text-slate-400"
          title={`/${cat.slug}`}
        >
          /{cat.slug}
        </p>
      </div>
    </div>

    <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/50 px-4 py-3 sm:px-5">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          aria-label="Edit category"
          onClick={() => {
            onEdit(cat);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-orange-200 hover:bg-orange-50 hover:text-[#e67300]"
        >
          <Edit2 size={13} className="stroke-[2.2]" />
          <span>Edit</span>
        </button>
        <button
          type="button"
          aria-label="Delete category"
          onClick={() => {
            onDelete(cat);
          }}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200/80 bg-white p-1.5 text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 size={14} className="stroke-[2.2]" />
        </button>
      </div>

      <Link
        to="/category/$id"
        params={{ id: cat.id }}
        className="inline-flex items-center gap-1 rounded-xl bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] transition-colors hover:bg-[#ff8c00] hover:text-white"
      >
        <span>Sub-categories</span>
        <ChevronRight size={13} className="stroke-[2.5]" />
      </Link>
    </div>
  </div>
);

const CategoriesTable = () => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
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

  const handleToggle = (cat: CategoryItem) => {
    toggleMutation.mutate({
      id: cat.id,
      isActive: !cat.isActive,
    });
  };

  const handleEdit = (cat: CategoryItem) => {
    setEditing(cat);
    setShowModal(true);
  };

  const handleDelete = (cat: CategoryItem) => {
    deleteMutation.reset();
    setDeleting({ id: cat.id, name: cat.name });
  };

  const items = data?.items ?? [];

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
          <div className="flex items-center gap-2.5">
            <fieldset
              className="m-0 inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-2xs"
              aria-label="View mode"
            >
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                onClick={() => {
                  setViewMode("grid");
                }}
                className={`rounded-lg p-1.5 transition-colors ${
                  viewMode === "grid"
                    ? "bg-slate-900 text-white"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                aria-label="Table view"
                aria-pressed={viewMode === "table"}
                onClick={() => {
                  setViewMode("table");
                }}
                className={`rounded-lg p-1.5 transition-colors ${
                  viewMode === "table"
                    ? "bg-slate-900 text-white"
                    : "text-slate-400 hover:text-slate-700"
                }`}
              >
                <List size={15} />
              </button>
            </fieldset>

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
          </div>
        }
      />

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div
              key={i}
              className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-start gap-4">
                <div className="h-24 w-24 shrink-0 animate-pulse rounded-2xl bg-slate-100 sm:h-28 sm:w-28" />
                <div className="flex-1 space-y-3 pt-1">
                  <div className="h-4 w-20 animate-pulse rounded bg-slate-100" />
                  <div className="h-5 w-3/4 animate-pulse rounded bg-slate-100" />
                  <div className="h-3.5 w-1/2 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00]">
            <Shapes size={22} />
          </div>
          <p className="mt-3 text-sm font-bold text-slate-800">
            No registered categories found
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Create your first service category to start organizing services.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setShowModal(true);
            }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#e67e00]"
          >
            <Plus size={14} className="stroke-[2.5]" />
            <span>Add Category</span>
          </button>
        </div>
      )}

      {!isLoading && items.length > 0 && viewMode === "grid" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((cat) => (
            <CategoryCard
              key={cat.id}
              cat={cat}
              isTogglePending={toggleMutation.isPending}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {!isLoading && items.length > 0 && viewMode === "table" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-180 border-collapse whitespace-nowrap text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="w-24 px-5 py-3">Image</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Sort Order</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {items.map((cat) => (
                  <tr
                    key={cat.id}
                    className="group transition-colors duration-150 hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-3">
                      <CategoryThumbnail
                        cat={cat}
                        sizeClass="h-14 w-14"
                        iconSizeClass="text-2xl"
                      />
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-800">
                      {cat.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">
                      /{cat.slug}
                    </td>
                    <td className="px-4 py-3 pl-8 text-xs font-bold text-slate-600">
                      #{cat.sortOrder}
                    </td>
                    <td className="px-4 py-3">
                      <StatusSwitch
                        cat={cat}
                        disabled={toggleMutation.isPending}
                        onToggle={handleToggle}
                      />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          aria-label="Edit category"
                          onClick={() => {
                            handleEdit(cat);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-orange-50 hover:text-[#ff8c00]"
                        >
                          <Edit2 size={14} className="stroke-[2.2]" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete category"
                          onClick={() => {
                            handleDelete(cat);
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
        </div>
      )}

      <div className="rounded-2xl border border-slate-200/80 bg-white px-5 py-3 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <Pagination
          page={data?.page ?? page}
          totalPages={data?.totalPages ?? 1}
          pageSize={PAGE_SIZE}
          totalItems={data?.total ?? 0}
          itemsCount={items.length}
          onPageChange={setPage}
        />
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
