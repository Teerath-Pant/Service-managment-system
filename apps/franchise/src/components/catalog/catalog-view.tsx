import type { ServiceCategoryOutput } from "@repo/schemas/service-category";
import type { ServicePackageOutput } from "@repo/schemas/service-package";
import type { ServiceSubCategoryOutput } from "@repo/schemas/service-sub-category";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Edit2,
  Package,
  Plus,
  Shapes,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import { PageHeader } from "@/components/shared/page-header";
import {
  CategoryFormModal,
  PackageFormModal,
  SubCategoryFormModal,
} from "./catalog-modals";

type CatalogTab = "categories" | "subCategories" | "packages";
const PAGE_SIZE = 10;

export function FranchiseCatalogView() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<CatalogTab>("categories");
  const [page, setPage] = useState(1);
  const [categoryFilter, setCategoryFilter] = useState("");

  const [categoryModal, setCategoryModal] = useState<
    "add" | ServiceCategoryOutput | null
  >(null);
  const [subCategoryModal, setSubCategoryModal] = useState<
    "add" | ServiceSubCategoryOutput | null
  >(null);
  const [packageModal, setPackageModal] = useState<
    "add" | ServicePackageOutput | null
  >(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "category" | "subCategory";
    id: string;
    name: string;
  } | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const categoriesQuery = useQuery(
    rpc.services.categories.list.queryOptions({
      input: { page: tab === "categories" ? page : 1, pageSize: 50 },
    }),
  );

  const subCategoriesQuery = useQuery(
    rpc.services.subCategories.list.queryOptions({
      input: {
        page: tab === "subCategories" ? page : 1,
        pageSize: 50,
        ...(tab === "subCategories" && categoryFilter !== ""
          ? { category: { id: categoryFilter } }
          : {}),
      },
    }),
  );

  const packagesQuery = useQuery(
    rpc.services.packages.list.queryOptions({
      input: { page: tab === "packages" ? page : 1, pageSize: PAGE_SIZE },
      enabled: tab === "packages",
    }),
  );

  const franchiseServicesQuery = useQuery(
    rpc.franchiseServices.list.queryOptions({
      input: { page: 1, pageSize: 200 },
      enabled: tab === "packages",
    }),
  );

  const ownPackageIds = useMemo(() => {
    const ids = new Set<string>();
    for (const item of franchiseServicesQuery.data?.items ?? []) {
      if (item.isOwn) {
        ids.add(item.packageId);
      }
    }
    return ids;
  }, [franchiseServicesQuery.data]);

  const categories = categoriesQuery.data?.items ?? [];
  const subCategories = subCategoriesQuery.data?.items ?? [];
  const packages = packagesQuery.data?.items ?? [];

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categoriesQuery.data?.items ?? []) {
      map.set(c.id, c.name);
    }
    return map;
  }, [categoriesQuery.data]);

  const subCategoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of subCategoriesQuery.data?.items ?? []) {
      map.set(s.id, s.name);
    }
    return map;
  }, [subCategoriesQuery.data]);

  const invalidateCatalog = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.services.key() });
    await queryClient.invalidateQueries({
      queryKey: rpc.franchiseServices.key(),
    });
  };

  const deleteCategoryMutation = useMutation(
    rpc.services.categories.delete.mutationOptions({
      meta: { successMessage: "Category deleted" },
      onSuccess: async () => {
        setDeleteTarget(null);
        setActionError(null);
        await invalidateCatalog();
      },
      onError: (err) => {
        setActionError(err.message);
      },
    }),
  );

  const deleteSubCategoryMutation = useMutation(
    rpc.services.subCategories.delete.mutationOptions({
      meta: { successMessage: "Sub-category deleted" },
      onSuccess: async () => {
        setDeleteTarget(null);
        setActionError(null);
        await invalidateCatalog();
      },
      onError: (err) => {
        setActionError(err.message);
      },
    }),
  );

  let addButtonLabel = "Add Package";
  if (tab === "categories") {
    addButtonLabel = "Add Category";
  } else if (tab === "subCategories") {
    addButtonLabel = "Add Sub-Category";
  }

  const handleAddClick = () => {
    setActionError(null);
    if (tab === "categories") {
      setCategoryModal("add");
    } else if (tab === "subCategories") {
      setSubCategoryModal("add");
    } else {
      setPackageModal("add");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Shapes}
        title="Own Catalog"
        description="Browse global platform categories or create and manage categories, sub-categories, and packages exclusive to your franchise."
        actions={
          <button
            type="button"
            onClick={handleAddClick}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#e67300]"
          >
            <Plus size={15} />
            <span>{addButtonLabel}</span>
          </button>
        }
      />

      <div className="rounded-2xl border border-orange-200/70 bg-orange-50/60 px-4 py-3 text-xs font-medium text-amber-900">
        Platform-wide items belong to Admin and are read-only here (use{" "}
        <span className="font-bold">Services &amp; Pricing</span> to toggle or
        override prices). Items you create here are scoped to your franchise
        service pincodes.
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200/80 bg-white p-1 shadow-2xs">
          {(
            [
              { id: "categories", label: "Categories" },
              { id: "subCategories", label: "Sub-Categories" },
              { id: "packages", label: "Packages" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setPage(1);
                setActionError(null);
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                tab === item.id
                  ? "bg-[#ff8c00] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === "subCategories" && (
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 focus:border-[#ff8c00] focus:outline-none"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {actionError !== null && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700">
          <AlertCircle size={15} />
          <span>{actionError}</span>
        </div>
      )}

      {tab === "categories" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {categoriesQuery.isLoading && (
            <LoadingState label="Loading categories…" />
          )}
          {!categoriesQuery.isLoading && categories.length === 0 && (
            <EmptyState
              icon={Shapes}
              title="No categories found"
              description="Add your first franchise category to group specialized local services."
            />
          )}
          {!categoriesQuery.isLoading && categories.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-4 py-3">Slug</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {categories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          {cat.image !== null && cat.image !== "" ? (
                            <img
                              src={cat.image}
                              alt={cat.name}
                              className="h-9 w-9 rounded-lg border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-500">
                              {cat.icon ?? cat.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <span className="font-bold text-slate-800">
                            {cat.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                        /{cat.slug}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            cat.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {cat.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label={`Edit ${cat.name}`}
                            onClick={() => {
                              setActionError(null);
                              setCategoryModal(cat);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${cat.name}`}
                            onClick={() => {
                              setActionError(null);
                              setDeleteTarget({
                                kind: "category",
                                id: cat.id,
                                name: cat.name,
                              });
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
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
          )}
        </div>
      )}

      {tab === "subCategories" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {subCategoriesQuery.isLoading && (
            <LoadingState label="Loading sub-categories…" />
          )}
          {!subCategoriesQuery.isLoading && subCategories.length === 0 && (
            <EmptyState
              icon={Shapes}
              title="No sub-categories found"
              description="Create a sub-category under a global or franchise category."
            />
          )}
          {!subCategoriesQuery.isLoading && subCategories.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Sub-Category</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {subCategories.map((sub) => (
                    <tr key={sub.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5 font-bold text-slate-800">
                        {sub.name}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                        {categoryNameById.get(sub.categoryId) ?? "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            sub.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {sub.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label={`Edit ${sub.name}`}
                            onClick={() => {
                              setActionError(null);
                              setSubCategoryModal(sub);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Edit2 size={15} />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${sub.name}`}
                            onClick={() => {
                              setActionError(null);
                              setDeleteTarget({
                                kind: "subCategory",
                                id: sub.id,
                                name: sub.name,
                              });
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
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
          )}
        </div>
      )}

      {tab === "packages" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {packagesQuery.isLoading && <LoadingState label="Loading packages…" />}
          {!packagesQuery.isLoading && packages.length === 0 && (
            <EmptyState
              icon={Package}
              title="No packages found"
              description="Create a franchise service package under any visible sub-category."
            />
          )}
          {!packagesQuery.isLoading && packages.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full whitespace-nowrap text-left text-sm">
                <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-6 py-3">Package</th>
                    <th className="px-4 py-3">Sub-Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {packages.map((pkg) => {
                    const isOwn = ownPackageIds.has(pkg.id);
                    return (
                      <tr key={pkg.id} className="hover:bg-slate-50/60">
                        <td className="px-6 py-3.5 font-bold text-slate-800">
                          {pkg.name}
                          {isOwn && (
                            <span className="ml-2 rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#e67300]">
                              Yours
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                          {subCategoryNameById.get(pkg.subcategoryId) ?? "—"}
                        </td>
                        <td className="px-4 py-3.5 text-xs font-bold text-slate-700">
                          ₹{pkg.discountPrice ?? pkg.basePrice}
                          {pkg.discountPrice !== null && (
                            <span className="ml-1.5 font-normal text-slate-400 line-through">
                              ₹{pkg.basePrice}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              pkg.isActive
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {pkg.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-right">
                          <button
                            type="button"
                            aria-label={`Edit ${pkg.name}`}
                            onClick={() => {
                              setActionError(null);
                              setPackageModal(pkg);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          >
                            <Edit2 size={15} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {packagesQuery.data !== undefined && packages.length > 0 && (
            <div className="border-t border-slate-100 px-6 py-3">
              <Pagination
                page={packagesQuery.data.page}
                totalPages={packagesQuery.data.totalPages}
                pageSize={PAGE_SIZE}
                totalItems={packagesQuery.data.total}
                itemsCount={packages.length}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      )}

      {categoryModal !== null && (
        <CategoryFormModal
          initialData={categoryModal === "add" ? undefined : categoryModal}
          onClose={() => {
            setCategoryModal(null);
          }}
        />
      )}

      {subCategoryModal !== null && (
        <SubCategoryFormModal
          categories={categories}
          initialData={
            subCategoryModal === "add" ? undefined : subCategoryModal
          }
          onClose={() => {
            setSubCategoryModal(null);
          }}
        />
      )}

      {packageModal !== null && (
        <PackageFormModal
          subCategories={subCategories}
          initialData={packageModal === "add" ? undefined : packageModal}
          onClose={() => {
            setPackageModal(null);
          }}
        />
      )}

      {deleteTarget !== null && (
        <FranchiseModal
          title={`Delete ${deleteTarget.kind === "category" ? "Category" : "Sub-Category"}`}
          subtitle={`Are you sure you want to delete "${deleteTarget.name}"?`}
          maxWidthClass="max-w-md"
          onClose={() => {
            setDeleteTarget(null);
          }}
        >
          <div className="space-y-4">
            <p className="text-xs text-slate-500">
              Only franchise-created items with no existing bookings can be
              deleted. Global items belong to Admin and cannot be deleted.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDeleteTarget(null);
                }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={
                  deleteCategoryMutation.isPending ||
                  deleteSubCategoryMutation.isPending
                }
                onClick={() => {
                  if (deleteTarget.kind === "category") {
                    deleteCategoryMutation.mutate({ id: deleteTarget.id });
                  } else {
                    deleteSubCategoryMutation.mutate({ id: deleteTarget.id });
                  }
                }}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        </FranchiseModal>
      )}
    </div>
  );
}
