import { FranchiseServiceStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  Check,
  Layers,
  Pencil,
  RotateCcw,
  Search,
  Shapes,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

const PAGE_SIZE = 10;

const inputClass =
  "w-24 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:border-orange-500 focus:outline-none";

type StatusTab = "offered" | FranchiseServiceStatus;

const statusTabs: { value: StatusTab; label: string }[] = [
  { value: "offered", label: "Offered" },
  { value: FranchiseServiceStatus.active, label: "Active" },
  { value: FranchiseServiceStatus.inactive, label: "Inactive" },
  { value: FranchiseServiceStatus.removed, label: "Removed" },
];

// Services this franchise offers, with its own price. Priority: the franchise's
// own price first, then the global package price.
export function ServicesView() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [statusTab, setStatusTab] = useState<StatusTab>("offered");
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [base, setBase] = useState("");
  const [discount, setDiscount] = useState("");

  const list = useQuery(
    rpc.franchiseServices.list.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(statusTab === "offered" ? {} : { status: statusTab }),
        search: search.trim() === "" ? undefined : search.trim(),
      },
    }),
  );

  const refresh = async () => {
    await queryClient.invalidateQueries({
      queryKey: rpc.franchiseServices.key(),
    });
  };

  const setStatus = useMutation({
    ...rpc.franchiseServices.setStatus.mutationOptions({
      meta: { successMessage: "Service updated" },
    }),
    onSuccess: async () => {
      setSelectedIds([]);
      await refresh();
    },
  });

  const setMany = useMutation({
    ...rpc.franchiseServices.setMany.mutationOptions({
      meta: { successMessage: "Services updated" },
    }),
    onSuccess: async () => {
      setSelectedIds([]);
      await refresh();
    },
  });

  const setPrice = useMutation({
    ...rpc.franchiseServices.setPrice.mutationOptions({
      meta: { successMessage: "Price saved" },
    }),
    onSuccess: async () => {
      setEditing(null);
      await refresh();
    },
  });

  const items = list.data?.items ?? [];
  const allSelected =
    items.length > 0 && items.every((item) => selectedIds.includes(item.packageId));

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((item) => item.packageId));
    }
  };

  const toggleOne = (packageId: string) => {
    setSelectedIds((prev) =>
      prev.includes(packageId)
        ? prev.filter((id) => id !== packageId)
        : [...prev, packageId],
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Layers}
        title="Services & Pricing"
        description="Choose which services you offer and set your own price. If you do not set one, the platform price is used."
        actions={
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-[#ff8c00]/50 hover:text-[#e67300]"
          >
            <Shapes size={15} />
            <span>Manage Own Catalog</span>
          </Link>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200/80 bg-white p-1 shadow-2xs">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setStatusTab(tab.value);
                setSelectedIds([]);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                statusTab === tab.value
                  ? "bg-[#ff8c00] text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search service name…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3.5 pl-10 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:outline-none"
          />
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200/80 bg-orange-50/70 px-4 py-3">
          <span className="text-xs font-bold text-[#e67300]">
            {selectedIds.length} selected
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={setMany.isPending}
              onClick={() => {
                setMany.mutate({
                  packageIds: selectedIds,
                  status: FranchiseServiceStatus.active,
                });
              }}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {statusTab === FranchiseServiceStatus.removed
                ? "Restore Selected"
                : "Enable Selected"}
            </button>
            {statusTab !== FranchiseServiceStatus.removed && (
              <>
                <button
                  type="button"
                  disabled={setMany.isPending}
                  onClick={() => {
                    setMany.mutate({
                      packageIds: selectedIds,
                      status: FranchiseServiceStatus.inactive,
                    });
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Disable Selected
                </button>
                <button
                  type="button"
                  disabled={setMany.isPending}
                  onClick={() => {
                    setMany.mutate({
                      packageIds: selectedIds,
                      status: FranchiseServiceStatus.removed,
                    });
                  }}
                  className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                >
                  Remove Selected
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {list.isLoading && <LoadingState label="Loading services…" />}
        {!list.isLoading && items.length === 0 && (
          <EmptyState
            icon={Layers}
            title="No services found"
            description="Services matching the selected filter appear here."
          />
        )}
        {!list.isLoading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      aria-label="Select all services on page"
                      checked={allSelected}
                      onChange={toggleAll}
                      className="h-4 w-4 rounded border-slate-300 accent-[#ff8c00]"
                    />
                  </th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Platform price</th>
                  <th className="px-4 py-3">Your price</th>
                  <th className="px-4 py-3">Offered</th>
                  <th className="px-6 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((svc) => {
                  const active = svc.status === FranchiseServiceStatus.active;
                  const removed = svc.status === FranchiseServiceStatus.removed;
                  const hasOverride = svc.priceOverrideBase !== null;

                  return (
                    <tr key={svc.packageId} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          aria-label={`Select ${svc.packageName}`}
                          checked={selectedIds.includes(svc.packageId)}
                          onChange={() => {
                            toggleOne(svc.packageId);
                          }}
                          className="h-4 w-4 rounded border-slate-300 accent-[#ff8c00]"
                        />
                      </td>
                      <td className="px-4 py-3.5 font-bold text-slate-800">
                        {svc.packageName}
                        {svc.isOwn && (
                          <span className="ml-2 rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#e67300]">
                            Yours
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                        {svc.categoryName}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        ₹{svc.discountPrice ?? svc.basePrice}
                        {svc.discountPrice !== null && (
                          <span className="ml-1.5 line-through">
                            ₹{svc.basePrice}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        {editing === svc.packageId ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              aria-label="Base price"
                              placeholder="Price"
                              value={base}
                              onChange={(e) => {
                                setBase(e.target.value);
                              }}
                              className={inputClass}
                            />
                            <input
                              aria-label="Discount price"
                              placeholder="Offer (opt.)"
                              value={discount}
                              onChange={(e) => {
                                setDiscount(e.target.value);
                              }}
                              className={inputClass}
                            />
                            <button
                              type="button"
                              aria-label="Save price"
                              disabled={setPrice.isPending}
                              onClick={() => {
                                setPrice.mutate({
                                  packageId: svc.packageId,
                                  basePrice:
                                    base.trim() === "" ? null : base.trim(),
                                  discountPrice:
                                    discount.trim() === ""
                                      ? null
                                      : discount.trim(),
                                });
                              }}
                              className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                            >
                              <Check size={13} />
                            </button>
                            <button
                              type="button"
                              aria-label="Cancel"
                              onClick={() => {
                                setEditing(null);
                              }}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                            >
                              <X size={13} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span
                              className={
                                hasOverride
                                  ? "font-bold text-emerald-700"
                                  : "text-slate-400"
                              }
                            >
                              {hasOverride
                                ? `₹${svc.priceOverrideDiscount ?? svc.priceOverrideBase}`
                                : "Platform price"}
                            </span>
                            <button
                              type="button"
                              aria-label={`Set price for ${svc.packageName}`}
                              onClick={() => {
                                setEditing(svc.packageId);
                                setBase(svc.priceOverrideBase ?? "");
                                setDiscount(svc.priceOverrideDiscount ?? "");
                              }}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-orange-50 hover:text-[#ff8c00]"
                            >
                              <Pencil size={13} />
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {removed ? (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
                            Removed
                          </span>
                        ) : (
                          <button
                            type="button"
                            role="switch"
                            aria-checked={active}
                            aria-label={`Toggle ${svc.packageName}`}
                            disabled={setStatus.isPending}
                            onClick={() => {
                              setStatus.mutate({
                                packageId: svc.packageId,
                                status: active
                                  ? FranchiseServiceStatus.inactive
                                  : FranchiseServiceStatus.active,
                              });
                            }}
                            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors ${
                              active ? "bg-emerald-500" : "bg-slate-300"
                            }`}
                          >
                            <span
                              className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                                active ? "translate-x-5" : "translate-x-0"
                              }`}
                            />
                          </button>
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        {removed ? (
                          <button
                            type="button"
                            disabled={setStatus.isPending}
                            onClick={() => {
                              setStatus.mutate({
                                packageId: svc.packageId,
                                status: FranchiseServiceStatus.active,
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-bold text-[#e67300] hover:bg-orange-100 disabled:opacity-50"
                          >
                            <RotateCcw size={12} />
                            <span>Restore</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Remove ${svc.packageName}`}
                            disabled={setStatus.isPending}
                            onClick={() => {
                              setStatus.mutate({
                                packageId: svc.packageId,
                                status: FranchiseServiceStatus.removed,
                              });
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {setPrice.isError && (
          <p className="px-6 py-2 text-xs font-semibold text-rose-600">
            {setPrice.error.message}
          </p>
        )}
        <div className="border-t border-slate-100 px-6 py-3">
          <Pagination
            page={list.data?.page ?? page}
            totalPages={list.data?.totalPages ?? 1}
            pageSize={PAGE_SIZE}
            totalItems={list.data?.total ?? 0}
            itemsCount={items.length}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  );
}
