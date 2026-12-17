import type { ServicePackageOutput } from "@repo/schemas/service-package";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
  Clock,
  Edit2,
  ImageOff,
  Loader2,
  Package,
  Plus,
  Star,
} from "lucide-react";
import { useState } from "react";
import PackageFormModal from "./package-form-modal";
import { PageHeader } from "./shared/page-header";

export default function PackagesTable({
  subCategoryId,
}: {
  subCategoryId: string;
}) {
  const [modalTarget, setModalTarget] = useState<
    "add" | ServicePackageOutput | null
  >(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const subCategoryQuery = useQuery(
    rpc.services.subCategories.get.queryOptions({
      input: { id: subCategoryId },
    }),
  );

  const packagesQuery = useQuery(
    rpc.services.packages.list.queryOptions({
      input: { subCategory: { id: subCategoryId }, page: 1, pageSize: 50 },
    }),
  );

  const packages = packagesQuery.data?.items ?? [];

  const toggleStatusMutation = useMutation(
    rpc.services.packages.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.services.packages.key(),
        });
        setTogglingId(null);
      },
      onError: () => {
        setTogglingId(null);
      },
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={subCategoryQuery.data?.name ?? "Packages"}
        description="Manage service packages, durations, and pricing under this sub-category."
        icon={Package}
        breadcrumb={
          <>
            <Link to="/categories" className="hover:text-[#ff8c00]">
              Categories
            </Link>
            <ChevronRight size={13} />
            {subCategoryQuery.data?.categoryId && (
              <>
                <Link
                  to="/category/$id"
                  params={{ id: subCategoryQuery.data.categoryId }}
                  className="hover:text-[#ff8c00]"
                >
                  Sub-categories
                </Link>
                <ChevronRight size={13} />
              </>
            )}
            <span className="text-slate-600">
              {subCategoryQuery.data?.name ?? "Packages"}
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
            <Plus size={16} /> Add Package
          </button>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-3.5">Package</th>
                <th className="px-6 py-3.5">Price</th>
                <th className="px-6 py-3.5">Duration</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {packagesQuery.isLoading && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
                    <span className="text-xs font-medium">
                      Loading packages...
                    </span>
                  </td>
                </tr>
              )}
              {!packagesQuery.isLoading && packages.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-sm font-medium text-slate-400"
                  >
                    No packages added yet. Create one to start receiving
                    bookings.
                  </td>
                </tr>
              )}
              {!packagesQuery.isLoading &&
                packages.map((pkg) => (
                  <tr
                    key={pkg.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        {pkg.image ? (
                          <img
                            src={pkg.image}
                            alt={pkg.name}
                            className="h-14 w-14 shrink-0 rounded-xl border border-slate-200/80 object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-slate-300">
                            <ImageOff size={16} />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-slate-800">
                              {pkg.name}
                            </span>
                            {pkg.isFeatured && (
                              <Star
                                size={13}
                                className="fill-amber-400 text-amber-500"
                              />
                            )}
                          </div>
                          {pkg.description && (
                            <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-400">
                              {pkg.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-sm font-bold text-emerald-700">
                        ₹
                        {Number(
                          pkg.discountPrice ?? pkg.basePrice,
                        ).toLocaleString("en-IN")}
                      </div>
                      {pkg.discountPrice && (
                        <div className="font-mono text-xs text-slate-400 line-through">
                          ₹{Number(pkg.basePrice).toLocaleString("en-IN")}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={13} className="text-slate-400" />
                        {pkg.durationMinutes} min
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={pkg.isActive}
                        aria-label={`Toggle ${pkg.name} status`}
                        disabled={togglingId === pkg.id}
                        onClick={() => {
                          setTogglingId(pkg.id);
                          toggleStatusMutation.mutate({
                            id: pkg.id,
                            isActive: !pkg.isActive,
                          });
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                          pkg.isActive ? "bg-emerald-500" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                            pkg.isActive ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          to="/service/$id"
                          params={{ id: pkg.id }}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-orange-50 hover:text-[#ff8c00]"
                        >
                          Features & Add-ons <ChevronRight size={14} />
                        </Link>
                        <button
                          type="button"
                          aria-label={`Edit ${pkg.name}`}
                          onClick={() => {
                            setModalTarget(pkg);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Edit2 size={15} />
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
        <PackageFormModal
          subCategoryId={subCategoryId}
          initial={modalTarget === "add" ? null : modalTarget}
          onClose={() => {
            setModalTarget(null);
          }}
        />
      )}
    </div>
  );
}
