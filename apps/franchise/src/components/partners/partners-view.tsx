import { PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Briefcase, Edit2, Eye, Plus, Search } from "lucide-react";
import { useState } from "react";
import {
  franchisePartnerMutations,
  franchisePartnerQueries,
} from "@/apis/partners.api";
import { PartnerDetailsModal } from "@/components/partners/partner-details-modal";
import { PartnerFormModal } from "@/components/partners/partner-form-modal";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import {
  KycStatusBadge,
  PartnerApprovalBadge,
  PartnerStatusBadge,
} from "@/components/shared/status-badges";
import type { FranchisePartner } from "@/schema/partner.schema";

const PAGE_SIZE = 10;

export function PartnersView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PartnerStatus | "all">(
    "all",
  );
  const [approvalFilter, setApprovalFilter] = useState<
    PartnerApprovalStatus | "all"
  >("all");
  const [availabilityFilter, setAvailabilityFilter] = useState<
    "all" | "online" | "offline"
  >("all");

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingPartner, setEditingPartner] = useState<FranchisePartner | null>(
    null,
  );
  const [selectedPartner, setSelectedPartner] =
    useState<FranchisePartner | null>(null);

  const { data, isLoading } = useQuery(
    franchisePartnerQueries.list({
      page,
      pageSize: PAGE_SIZE,
      search: search.trim() === "" ? undefined : search.trim(),
      status: statusFilter,
      approvalStatus: approvalFilter,
      availability: availabilityFilter,
    }),
  );

  const toggleAvailability = useMutation(
    franchisePartnerMutations.toggleAvailability(),
  );

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Briefcase}
        title="Partner Management"
        description="Manage territory service partners, KYC documents, service assignments, availability, and earnings."
        badge={
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            {data?.total ?? 0} partners
          </span>
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setEditingPartner(null);
              setShowFormModal(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#e67e00] active:scale-[0.98]"
          >
            <Plus size={14} className="stroke-[2.5]" />
            <span>Add Partner</span>
          </button>
        }
      />

      {/* Search & Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search partner by name, email, or phone…"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-10 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by account status"
          value={statusFilter}
          onChange={(e) => {
            const matched = PartnerStatus.values.find(
              (v) => v === e.target.value,
            );
            setStatusFilter(matched ?? "all");
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
        >
          <option value="all">All Statuses</option>
          {PartnerStatus.values.map((st) => (
            <option key={st} value={st}>
              {st.toUpperCase()}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by approval status"
          value={approvalFilter}
          onChange={(e) => {
            const matched = PartnerApprovalStatus.values.find(
              (v) => v === e.target.value,
            );
            setApprovalFilter(matched ?? "all");
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
        >
          <option value="all">All Approvals</option>
          {PartnerApprovalStatus.values.map((st) => (
            <option key={st} value={st}>
              {st.toUpperCase()}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by availability"
          value={availabilityFilter}
          onChange={(e) => {
            const val = e.target.value;
            if (val === "online" || val === "offline") {
              setAvailabilityFilter(val);
            } else {
              setAvailabilityFilter("all");
            }
            setPage(1);
          }}
          className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
        >
          <option value="all">All Availability</option>
          <option value="online">Online Only</option>
          <option value="offline">Offline Only</option>
        </select>
      </div>

      {/* Partners Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {isLoading && <LoadingState label="Loading franchise partners…" />}

        {!isLoading && items.length === 0 && (
          <EmptyState
            icon={Briefcase}
            title="No Partners Found"
            description="Your franchise partner directory is currently empty. Add a partner to manage documents, availability, service assignments, and earnings."
            action={
              <button
                type="button"
                onClick={() => {
                  setEditingPartner(null);
                  setShowFormModal(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#e67e00]"
              >
                <Plus size={14} />
                <span>Add Partner</span>
              </button>
            }
          />
        )}

        {!isLoading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-3">Partner</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Approval</th>
                  <th className="px-4 py-3">KYC</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Availability</th>
                  <th className="px-4 py-3">Earnings</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((partner) => (
                  <tr key={partner.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5">
                      <p className="font-bold text-slate-800">
                        {partner.fullName}
                      </p>
                      <p className="text-xs text-slate-400">
                        {partner.experienceYears} yrs exp •{" "}
                        {partner.completedJobs} jobs
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-slate-700">
                        {partner.phone}
                      </p>
                      <p className="text-slate-400">{partner.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <PartnerApprovalBadge status={partner.approvalStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <KycStatusBadge status={partner.kycStatus} />
                    </td>
                    <td className="px-4 py-3.5">
                      <PartnerStatusBadge status={partner.status} />
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        disabled={toggleAvailability.isPending}
                        onClick={() => {
                          toggleAvailability.mutate({
                            partnerId: partner.id,
                            onlineStatus: !partner.onlineStatus,
                          });
                        }}
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          partner.onlineStatus
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                        }`}
                      >
                        {partner.onlineStatus ? "Online" : "Offline"}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-800">
                      ₹{partner.totalEarned}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          aria-label="View partner details"
                          onClick={() => {
                            setSelectedPartner(partner);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          type="button"
                          aria-label="Edit partner"
                          onClick={() => {
                            setEditingPartner(partner);
                            setShowFormModal(true);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-orange-50 hover:text-[#ff8c00]"
                        >
                          <Edit2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-100 px-6 py-3">
          <Pagination
            page={data?.page ?? page}
            totalPages={data?.totalPages ?? 1}
            pageSize={PAGE_SIZE}
            totalItems={data?.total ?? 0}
            itemsCount={items.length}
            onPageChange={setPage}
          />
        </div>
      </div>

      {showFormModal && (
        <PartnerFormModal
          initialData={editingPartner}
          onClose={() => {
            setShowFormModal(false);
          }}
        />
      )}

      {selectedPartner !== null && (
        <PartnerDetailsModal
          partner={selectedPartner}
          onEdit={(partner) => {
            setEditingPartner(partner);
            setShowFormModal(true);
          }}
          onClose={() => {
            setSelectedPartner(null);
          }}
        />
      )}
    </div>
  );
}
