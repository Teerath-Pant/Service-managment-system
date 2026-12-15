import Pagination from "@shared/components/pagination";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, Edit2, Layers, Plus, Search } from "lucide-react";
import { useState } from "react";
import {
  franchiseServiceMutations,
  franchiseServiceQueries,
} from "@/apis/services.api";
import { ServiceFormModal } from "@/components/services/service-form-modal";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import type { FranchiseServiceListing } from "@/schema/service.schema";

const PAGE_SIZE = 10;

type ServicesTab = "franchise" | "platform";

export function ServicesView() {
  const [tab, setTab] = useState<ServicesTab>("franchise");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "disabled"
  >("all");
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] =
    useState<FranchiseServiceListing | null>(null);

  const queryParams = {
    page,
    pageSize: PAGE_SIZE,
    search: search.trim() === "" ? undefined : search.trim(),
    categoryId: categoryId === "" ? undefined : categoryId,
    status: statusFilter,
  };

  const categoriesQuery = useQuery(franchiseServiceQueries.categories());
  const listingsQuery = useQuery(franchiseServiceQueries.listings(queryParams));
  const platformQuery = useQuery(
    franchiseServiceQueries.platformList(queryParams),
  );

  const toggleActive = useMutation(franchiseServiceMutations.toggleActive());
  const selectPlatform = useMutation(
    franchiseServiceMutations.selectPlatform(),
  );

  const categories = categoriesQuery.data ?? [];
  const listings = listingsQuery.data?.items ?? [];
  const platformServices = platformQuery.data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Layers}
        title="Service Management"
        description="Select available platform services, configure franchise pricing, descriptions, images, and availability."
        badge={
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            {tab === "franchise"
              ? `${listingsQuery.data?.total ?? 0} listings`
              : `${platformQuery.data?.total ?? 0} platform services`}
          </span>
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingService(null);
              setShowModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#e67e00] active:scale-[0.98]"
          >
            <Plus size={14} className="stroke-[2.5]" />
            <span>Add Service Listing</span>
          </button>
        }
      />

      {/* Tabs + Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setTab("franchise");
                setPage(1);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                tab === "franchise"
                  ? "bg-orange-50 text-[#e67300] ring-1 ring-orange-200"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Franchise Services
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("platform");
                setPage(1);
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                tab === "platform"
                  ? "bg-orange-50 text-[#e67300] ring-1 ring-orange-200"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Available Platform Services
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search service name or description…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-10 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by category"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>

          {tab === "franchise" && (
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "active" || v === "disabled") {
                  setStatusFilter(v);
                } else {
                  setStatusFilter("all");
                }
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Enabled Only</option>
              <option value="disabled">Disabled Only</option>
            </select>
          )}
        </div>
      </div>

      {/* Franchise Services Tab */}
      {tab === "franchise" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {listingsQuery.isLoading && (
            <LoadingState label="Loading franchise services…" />
          )}

          {!listingsQuery.isLoading && listings.length === 0 && (
            <EmptyState
              icon={Layers}
              title="No Franchise Service Listings"
              description="No services have been configured yet. Create a custom service listing or select from available platform services."
              action={
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingService(null);
                      setShowModal(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#e67e00]"
                  >
                    <Plus size={14} />
                    <span>Add Service Listing</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTab("platform");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                  >
                    Browse Platform Services
                  </button>
                </div>
              }
            />
          )}

          {!listingsQuery.isLoading && listings.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-3">Service</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Pricing</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {listings.map((svc) => (
                    <tr key={svc.id} className="hover:bg-slate-50/60">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          {svc.image !== null && svc.image !== "" ? (
                            <img
                              src={svc.image}
                              alt={svc.name}
                              className="h-12 w-12 shrink-0 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                            />
                          ) : (
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-300">
                              <Layers className="h-5 w-5" />
                            </span>
                          )}
                          <span className="max-w-xs truncate font-bold text-slate-800">
                            {svc.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                        {svc.categoryName}
                      </td>
                      <td className="px-4 py-3.5 text-xs">
                        <span className="font-bold text-slate-900">
                          ₹{svc.discountPrice ?? svc.basePrice}
                        </span>
                        {svc.discountPrice !== null && (
                          <span className="ml-1.5 text-slate-400 line-through">
                            ₹{svc.basePrice}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                        {svc.durationMinutes} min
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={svc.isActive}
                          aria-label={`Toggle ${svc.name} status`}
                          disabled={toggleActive.isPending}
                          onClick={() => {
                            toggleActive.mutate({
                              id: svc.id,
                              isActive: !svc.isActive,
                            });
                          }}
                          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent transition-colors ${
                            svc.isActive ? "bg-emerald-500" : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                              svc.isActive ? "translate-x-5" : "translate-x-0"
                            }`}
                          />
                        </button>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          type="button"
                          aria-label="Edit service"
                          onClick={() => {
                            setEditingService(svc);
                            setShowModal(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-orange-50 hover:text-[#ff8c00]"
                        >
                          <Edit2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-slate-100 px-6 py-3">
            <Pagination
              page={listingsQuery.data?.page ?? page}
              totalPages={listingsQuery.data?.totalPages ?? 1}
              pageSize={PAGE_SIZE}
              totalItems={listingsQuery.data?.total ?? 0}
              itemsCount={listings.length}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {/* Available Platform Services Tab */}
      {tab === "platform" && (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {platformQuery.isLoading && (
            <LoadingState label="Loading platform services…" />
          )}

          {!platformQuery.isLoading && platformServices.length === 0 && (
            <EmptyState
              icon={Layers}
              title="No Platform Services Available"
              description="Available platform service templates and categories will populate here once connected to the backend catalog API."
            />
          )}

          {!platformQuery.isLoading && platformServices.length > 0 && (
            <div className="divide-y divide-slate-100">
              {platformServices.map((svc) => (
                <div
                  key={svc.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50/60"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                      {svc.image !== null && svc.image !== "" ? (
                        <img
                          src={svc.image}
                          alt={svc.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Layers className="h-5 w-5 text-slate-300" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {svc.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {svc.categoryName} • ₹{svc.suggestedPrice} •{" "}
                        {svc.durationMinutes} min
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={
                      svc.selectedByFranchise || selectPlatform.isPending
                    }
                    onClick={() => {
                      selectPlatform.mutate(svc.id);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                      svc.selectedByFranchise
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-orange-50 text-[#e67300] hover:bg-[#ff8c00] hover:text-white"
                    }`}
                  >
                    {svc.selectedByFranchise ? (
                      <>
                        <Check size={14} />
                        <span>Selected</span>
                      </>
                    ) : (
                      <>
                        <Plus size={14} />
                        <span>Select Service</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="border-t border-slate-100 px-6 py-3">
            <Pagination
              page={platformQuery.data?.page ?? page}
              totalPages={platformQuery.data?.totalPages ?? 1}
              pageSize={PAGE_SIZE}
              totalItems={platformQuery.data?.total ?? 0}
              itemsCount={platformServices.length}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}

      {showModal && (
        <ServiceFormModal
          initialData={editingService}
          onClose={() => {
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}
