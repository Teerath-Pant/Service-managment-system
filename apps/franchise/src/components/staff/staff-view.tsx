import type { FranchiseStaffOutput } from "@repo/schemas/franchise-staff";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Edit2,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useState } from "react";
import { franchiseStaffMutations, franchiseStaffQueries } from "@/apis/staff.api";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import { PageHeader } from "@/components/shared/page-header";
import { StaffFormModal } from "./staff-form-modal";
import { STAFF_PERMISSION_LABEL } from "./staff-permissions";

const PAGE_SIZE = 10;

type StatusFilter = "all" | "active" | "inactive";

const filterPills: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

const formatLastActive = (date: Date | null | undefined) => {
  if (date === null || date === undefined) {
    return "Never signed in";
  }
  const diffMs = Date.now() - date.getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 2) {
    return "Just now";
  }
  if (mins < 60) {
    return `${mins}m ago`;
  }
  const hours = Math.floor(mins / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  return date.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export function StaffView() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [modalTarget, setModalTarget] = useState<
    "add" | FranchiseStaffOutput | null
  >(null);
  const [deleteTarget, setDeleteTarget] =
    useState<FranchiseStaffOutput | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const queryClient = useQueryClient();

  const listQuery = useQuery(
    franchiseStaffQueries.list({
      page,
      pageSize: PAGE_SIZE,
      ...(search.trim() === "" ? {} : { search: search.trim() }),
      ...(statusFilter === "all"
        ? {}
        : { isActive: statusFilter === "active" }),
    }),
  );

  const items = listQuery.data?.items ?? [];
  const total = listQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const toggleStatusMutation = useMutation({
    ...franchiseStaffMutations.update(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: rpc.franchises.staff.key(),
      });
      setTogglingId(null);
    },
    onError: () => {
      setTogglingId(null);
    },
  });

  const deleteMutation = useMutation({
    ...franchiseStaffMutations.remove(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: rpc.franchises.staff.key(),
      });
      setDeleteTarget(null);
      setDeleteError(null);
    },
    onError: (error) => {
      setDeleteError(
        error instanceof Error ? error.message : "Failed to remove staff",
      );
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        icon={UserCheck}
        title="Staff Members"
        description="Add staff accounts for your franchise and control permissions for services, bookings, partners, and customers."
        badge={
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
            {total} {total === 1 ? "member" : "members"}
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
            <Plus size={16} /> Add Staff Member
          </button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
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
            placeholder="Search staff by name, email, phone, or role..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-10 text-sm text-slate-800 placeholder-slate-400 focus:border-[#ff8c00] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {filterPills.map((pill) => (
            <button
              key={pill.value}
              type="button"
              onClick={() => {
                setStatusFilter(pill.value);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                statusFilter === pill.value
                  ? "bg-[#ff8c00] text-white shadow-xs"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {listQuery.isLoading && <LoadingState label="Loading staff team…" />}

        {!listQuery.isLoading && items.length === 0 && (
          <EmptyState
            icon={ShieldCheck}
            title="No staff members yet"
            description="Add staff members with login credentials and choose whether they manage bookings, services, partners, or customers."
            action={
              <button
                type="button"
                onClick={() => {
                  setModalTarget("add");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#e67e00]"
              >
                <Plus size={14} /> Add Staff Member
              </button>
            }
          />
        )}

        {!listQuery.isLoading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-3.5">Staff Member</th>
                  <th className="px-6 py-3.5">Portal Login</th>
                  <th className="px-6 py-3.5">Permissions</th>
                  <th className="px-6 py-3.5">Last Active</th>
                  <th className="px-6 py-3.5">Active</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((member) => (
                  <tr
                    key={member.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-900">
                        {member.fullName}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-slate-500">
                        {member.designation ?? "Operations Staff"}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-mono text-xs font-semibold text-slate-700">
                        {member.email}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {member.phone}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex max-w-xs flex-wrap gap-1.5">
                        {member.permissions.map((perm) => (
                          <span
                            key={perm}
                            className="rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-bold text-[#e67300] ring-1 ring-orange-200/70"
                          >
                            {STAFF_PERMISSION_LABEL.get(perm) ?? perm}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                      {formatLastActive(member.lastActiveAt)}
                    </td>

                    <td className="px-6 py-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={member.isActive}
                        aria-label={`Toggle ${member.fullName} active status`}
                        disabled={togglingId === member.id}
                        onClick={() => {
                          setTogglingId(member.id);
                          toggleStatusMutation.mutate({
                            id: member.id,
                            isActive: !member.isActive,
                          });
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-none disabled:opacity-50 ${
                          member.isActive ? "bg-emerald-500" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition ${
                            member.isActive ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Edit ${member.fullName}`}
                          onClick={() => {
                            setModalTarget(member);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${member.fullName}`}
                          onClick={() => {
                            setDeleteError(null);
                            setDeleteTarget(member);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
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
        <StaffFormModal
          initial={modalTarget === "add" ? null : modalTarget}
          onClose={() => {
            setModalTarget(null);
          }}
        />
      )}

      {deleteTarget !== null && (
        <FranchiseModal
          title={`Remove "${deleteTarget.fullName}"?`}
          subtitle="Their Staff Panel login will be permanently deleted."
          maxWidthClass="max-w-md"
          onClose={() => {
            if (!deleteMutation.isPending) {
              setDeleteTarget(null);
              setDeleteError(null);
            }
          }}
        >
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              If this member already replied to tickets or you only want to
              pause access temporarily, switch them to Inactive instead.
            </p>
            {deleteError !== null && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {deleteError}
              </p>
            )}
            <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteError(null);
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => {
                  deleteMutation.mutate({ id: deleteTarget.id });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {deleteMutation.isPending && (
                  <Loader2 size={13} className="animate-spin" />
                )}
                {deleteMutation.isPending ? "Removing…" : "Remove Staff"}
              </button>
            </div>
          </div>
        </FranchiseModal>
      )}
    </div>
  );
}
