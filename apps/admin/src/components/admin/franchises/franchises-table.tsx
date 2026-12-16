import type { FranchiseOutput } from "@repo/schemas/franchise";
import { FranchiseStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  Edit2,
  Loader2,
  MapPin,
  Plus,
  Search,
  Trash2,
  UserRound,
} from "lucide-react";
import { useState } from "react";
import { ConfirmDeleteDialog } from "@/components/admin/shared/confirm-delete-dialog";
import { PageHeader } from "@/components/admin/shared/page-header";
import FranchiseFormModal from "./franchise-form-modal";

const PAGE_SIZE = 10;

const parseFranchiseStatus = (value: string): FranchiseStatus => {
  const matched = FranchiseStatus.values.find((s) => s === value);
  return matched ?? FranchiseStatus.active;
};

const statusFilters: { value: "all" | FranchiseStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: FranchiseStatus.active, label: "Active" },
  { value: FranchiseStatus.suspended, label: "Suspended" },
  { value: FranchiseStatus.inactive, label: "Inactive" },
];

const statusBadgeStyle: Record<FranchiseStatus, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  suspended: "bg-amber-50 text-amber-700 border-amber-200/70",
  inactive: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function FranchisesTable() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | FranchiseStatus>("all");
  const [page, setPage] = useState(1);
  const [modalTarget, setModalTarget] = useState<"add" | FranchiseOutput | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<FranchiseOutput | null>(
    null,
  );
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const query = useQuery(
    rpc.franchises.list.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(status === "all" ? {} : { status }),
        ...(search.trim() ? { search: search.trim() } : {}),
      },
    }),
  );

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const statusMutation = useMutation(
    rpc.franchises.update.mutationOptions({
      meta: { successMessage: "Franchise status updated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpc.franchises.key() });
      },
    }),
  );

  const deleteMutation = useMutation(
    rpc.franchises.delete.mutationOptions({
      meta: { successMessage: "Franchise deleted" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpc.franchises.key() });
        setDeleteTarget(null);
        setDeleteError(null);
      },
      onError: (err) => {
        setDeleteError(
          err instanceof Error ? err.message : "Failed to delete franchise",
        );
      },
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Building2}
        title="Franchises"
        description="Create regional franchises, assign exclusive postal codes, set commissions, and manage portal logins."
        badge={
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
            {total} {total === 1 ? "franchise" : "franchises"}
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
            <Plus size={16} /> Add Franchise
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="relative min-w-60 flex-1 max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by franchise name, city, state, or email..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3.5 pl-10 text-sm text-slate-800 placeholder-slate-400 focus:border-[#ff8c00] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {statusFilters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => {
                setStatus(f.value);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                status === f.value
                  ? "bg-[#ff8c00] text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-3.5">Franchise</th>
                <th className="px-6 py-3.5">Owner Login</th>
                <th className="px-6 py-3.5">Service Pincodes</th>
                <th className="px-6 py-3.5">Commission &amp; Volume</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {query.isLoading && (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
                    <span className="text-xs font-medium">
                      Loading franchises...
                    </span>
                  </td>
                </tr>
              )}
              {!query.isLoading && items.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-14 text-center text-sm font-medium text-slate-400"
                  >
                    No franchises found. Click Add Franchise to create one.
                  </td>
                </tr>
              )}
              {!query.isLoading &&
                items.map((franchise) => (
                  <tr
                    key={franchise.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-900">
                        {franchise.name}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-slate-500">
                        <MapPin size={12} className="text-slate-400" />
                        {franchise.city}, {franchise.state}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {franchise.contactEmail} · {franchise.contactPhone}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      {franchise.owner ? (
                        <div>
                          <div className="flex items-center gap-1.5">
                            <UserRound size={13} className="text-slate-400" />
                            <span className="text-xs font-bold text-slate-800">
                              {franchise.owner.fullName}
                            </span>
                            {!franchise.owner.isActive && (
                              <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-bold text-rose-600">
                                Disabled
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                            {franchise.owner.email}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {franchise.owner.phone}
                          </p>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          No owner linked
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex max-w-52 flex-wrap gap-1">
                        {franchise.postalCodes.slice(0, 3).map((code) => (
                          <span
                            key={code}
                            className="rounded-md bg-orange-50 px-2 py-0.5 font-mono text-[11px] font-bold text-[#e67300]"
                          >
                            {code}
                          </span>
                        ))}
                        {franchise.postalCodes.length > 3 && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                            +{franchise.postalCodes.length - 3} more
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="font-mono text-sm font-bold text-slate-800">
                        {franchise.commissionPercentage}%
                      </span>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                        {franchise.partnerCount} partners ·{" "}
                        {franchise.bookingCount} bookings
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <select
                        aria-label={`Change status for ${franchise.name}`}
                        value={franchise.status}
                        disabled={statusMutation.isPending}
                        onChange={(e) => {
                          statusMutation.mutate({
                            id: franchise.id,
                            status: parseFranchiseStatus(e.target.value),
                          });
                        }}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold capitalize focus:outline-none ${statusBadgeStyle[franchise.status]}`}
                      >
                        <option value={FranchiseStatus.active}>Active</option>
                        <option value={FranchiseStatus.suspended}>
                          Suspended
                        </option>
                        <option value={FranchiseStatus.inactive}>
                          Inactive
                        </option>
                      </select>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Edit ${franchise.name}`}
                          onClick={() => {
                            setModalTarget(franchise);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${franchise.name}`}
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(franchise);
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

        <div className="border-t border-slate-100 px-6 py-3.5">
          <Pagination
            page={page}
            totalPages={totalPages}
            pageSize={PAGE_SIZE}
            totalItems={total}
            itemsCount={items.length}
            onPageChange={setPage}
          />
        </div>
      </div>

      {modalTarget !== null && (
        <FranchiseFormModal
          initial={modalTarget === "add" ? null : modalTarget}
          onClose={() => {
            setModalTarget(null);
          }}
        />
      )}

      {deleteTarget !== null && (
        <ConfirmDeleteDialog
          title={`Delete "${deleteTarget.name}"?`}
          description="Removes this franchise, its pincode mappings, and its owner login. Deletion is blocked if partners, bookings, or payouts already exist."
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
