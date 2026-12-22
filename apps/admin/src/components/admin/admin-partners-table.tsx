import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  Eye,
  FileCheck2,
  Loader2,
  Search,
  Star,
  X,
} from "lucide-react";
import { PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { KycStatusBadge } from "@shared/components/kyc-badge";
import PartnerActions from "@/components/admin/users/partner-actions";
import { PlatformCommission } from "@/components/admin/users/commission-editor";
import PartnerDocumentsDialog from "@/components/admin/users/partner-documents-dialog";
import { StatCard } from "@/components/admin/shared/stat-card";

const PAGE_SIZE = 10;

const approvalBadgeClass: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200/70",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  rejected: "bg-rose-50 text-rose-700 border-rose-200/70",
  suspended: "bg-rose-100 text-rose-800 border-rose-200",
};

const statusBadgeClass: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  inactive: "bg-slate-100 text-slate-600 border-slate-200",
  blocked: "bg-rose-100 text-rose-800 border-rose-200",
};

const isPartnerApprovalStatus = (
  value: string,
): value is (typeof PartnerApprovalStatus.values)[number] | "All" =>
  value === "All" ||
  PartnerApprovalStatus.values.some((status) => status === value);

const isPartnerStatus = (
  value: string,
): value is (typeof PartnerStatus.values)[number] | "All" =>
  value === "All" || PartnerStatus.values.some((status) => status === value);

export function PartnerReviewsSection({ partnerId }: { partnerId: string }) {
  const { data, isLoading } = useQuery(
    rpc.reviews.listForPartner.queryOptions({
      input: { partnerId, page: 1, pageSize: 5 },
    }),
  );

  return (
    <div className="space-y-2 border-t border-slate-100 pt-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Recent Customer Reviews
        </p>
        {data !== undefined && (
          <span className="text-[11px] font-semibold text-slate-400">
            {data.total} total
          </span>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Loader2 size={13} className="animate-spin" />
          <span>Loading reviews…</span>
        </div>
      )}

      {!isLoading && data?.items.length === 0 && (
        <p className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2.5 text-xs text-slate-400">
          No customer reviews yet.
        </p>
      )}

      {data && data.items.length > 0 && (
        <div className="max-h-36 space-y-2 overflow-y-auto pr-1">
          {data.items.map((rev) => (
            <div
              key={rev.id}
              className="rounded-xl border border-slate-100 bg-slate-50/60 p-2.5 text-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-slate-500">
                  {rev.createdAt.toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                  <Star size={11} className="fill-amber-400 text-amber-400" />
                  {rev.rating}
                </span>
              </div>
              {rev.review !== null && rev.review !== "" && (
                <p className="mt-1 text-slate-600">{rev.review}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const AdminPartnersTable = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  const [approvalFilter, setApprovalFilter] = useState<
    (typeof PartnerApprovalStatus.values)[number] | "All"
  >("All");

  const [statusFilter, setStatusFilter] = useState<
    (typeof PartnerStatus.values)[number] | "All"
  >("All");

  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(
    null,
  );
  const [showDocuments, setShowDocuments] = useState(false);

  const listQuery = rpc.partners.profile.listAll.queryOptions({
    input: {
      page,
      pageSize: PAGE_SIZE,
      ...(approvalFilter === "All" ? {} : { approvalStatus: approvalFilter }),
      ...(statusFilter === "All" ? {} : { status: statusFilter }),
    },
  });
  const { data, isLoading } = useQuery(listQuery);

  const visiblePartners = useMemo(() => {
    if (!data) {
      return [];
    }
    if (!searchTerm.trim()) {
      return data.items;
    }
    const term = searchTerm.toLowerCase();
    return data.items.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.email.toLowerCase().includes(term),
    );
  }, [data, searchTerm]);

  const approvedCount =
    data?.items.filter((p) => p.approvalStatus === "approved").length ?? 0;
  const kycVerifiedCount =
    data?.items.filter((p) => p.kycStatus === "verified").length ?? 0;

  const selectedPartnerRow = data?.items.find(
    (p) => p.id === selectedPartnerId,
  );
  const partnerDetailQuery = useQuery(
    rpc.partners.profile.get.queryOptions({
      input: { id: selectedPartnerId ?? "" },
      enabled: selectedPartnerId !== null,
    }),
  );
  const partnerBio = partnerDetailQuery.data?.bio ?? selectedPartnerRow?.bio;
  let selectedPartner = selectedPartnerRow;
  if (selectedPartnerRow !== undefined && partnerDetailQuery.data !== undefined) {
    selectedPartner = {
      ...selectedPartnerRow,
      ...partnerDetailQuery.data,
    };
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Matching Partners"
          value={data?.total ?? "…"}
          note="Across selected approval & status filters"
          badge="Directory"
          icon={Briefcase}
          tone="indigo"
        />
        <StatCard
          label="Approved on Page"
          value={data ? `${approvedCount} / ${data.items.length}` : "…"}
          note={`Active approved pros on page ${page}`}
          badge="Approved"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label="KYC Verified on Page"
          value={data ? `${kycVerifiedCount} / ${data.items.length}` : "…"}
          note="Partners with verified identity docs"
          badge="Compliance"
          icon={BadgeCheck}
          tone="orange"
        />
      </div>

      <PlatformCommission />

      <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="border-b border-slate-100 px-6 py-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:max-w-xs">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <Search className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="text"
                className="block w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pr-3 pl-9 text-sm placeholder-slate-400 transition-colors focus:border-[#ff8c00] focus:bg-white focus:outline-none"
                placeholder="Filter this page by name or email..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                }}
              />
            </div>

            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <select
                aria-label="Filter by approval status"
                className="flex-1 rounded-xl border border-slate-200 bg-white py-2 pr-8 pl-3 text-xs font-bold text-slate-700 focus:border-[#ff8c00] focus:outline-none sm:flex-none"
                value={approvalFilter}
                onChange={(e) => {
                  const { value } = e.target;
                  if (isPartnerApprovalStatus(value)) {
                    setApprovalFilter(value);
                    setPage(1);
                  }
                }}
              >
                <option value="All">All Approval</option>
                {PartnerApprovalStatus.values.map((v) => (
                  <option key={v} value={v}>
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by account status"
                className="flex-1 rounded-xl border border-slate-200 bg-white py-2 pr-8 pl-3 text-xs font-bold text-slate-700 focus:border-[#ff8c00] focus:outline-none sm:flex-none"
                value={statusFilter}
                onChange={(e) => {
                  const { value } = e.target;
                  if (isPartnerStatus(value)) {
                    setStatusFilter(value);
                    setPage(1);
                  }
                }}
              >
                <option value="All">All Status</option>
                {PartnerStatus.values.map((v) => (
                  <option key={v} value={v}>
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Partner
                </th>
                <th className="px-3.5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Email
                </th>
                <th className="px-3.5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Phone
                </th>
                <th className="px-3.5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Franchise
                </th>
                <th className="px-3.5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Rating
                </th>
                <th className="px-3.5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Approval
                </th>
                <th className="px-3.5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  KYC
                </th>
                <th className="px-3.5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Status
                </th>
                <th className="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && (
                <tr>
                  <td
                    colSpan={9}
                    className="py-12 text-center text-sm text-slate-400"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2
                        size={20}
                        className="animate-spin text-slate-300"
                      />
                      <span>Loading partners…</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading &&
                visiblePartners.map((partner) => (
                  <tr
                    key={partner.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center space-x-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-[#ff8c00]">
                          {(partner.fullName || partner.name)
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                        <div>
                          <span className="block text-sm font-bold text-slate-800">
                            {partner.fullName || partner.name}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            {partner.completedJobs} jobs completed
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-3.5 py-3.5 text-sm text-slate-600">
                      {partner.email}
                    </td>
                    <td className="px-3.5 py-3.5 text-sm font-medium text-slate-600">
                      {partner.phone}
                    </td>
                    <td className="px-3.5 py-3.5 text-sm">
                      {partner.franchiseName === null ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <span className="inline-flex max-w-40 truncate rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-800">
                          {partner.franchiseName}
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-3.5 text-sm font-semibold text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <Star
                          size={13}
                          className="fill-amber-400 text-amber-400"
                        />
                        {partner.averageRating}
                        <span className="text-xs font-normal text-slate-400">
                          ({partner.totalReviews})
                        </span>
                      </span>
                    </td>
                    <td className="px-3.5 py-3.5 text-sm">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                          approvalBadgeClass[partner.approvalStatus] ??
                          "border-slate-200 bg-slate-100 text-slate-700"
                        }`}
                      >
                        {partner.approvalStatus}
                      </span>
                    </td>
                    <td className="px-3.5 py-3.5 text-sm">
                      <KycStatusBadge status={partner.kycStatus} />
                    </td>
                    <td className="px-3.5 py-3.5 text-sm">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                          statusBadgeClass[partner.status] ??
                          "border-slate-200 bg-slate-100 text-slate-700"
                        }`}
                      >
                        {partner.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right text-sm">
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          aria-label="View details"
                          onClick={() => {
                            setSelectedPartnerId(partner.id);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] transition-colors hover:bg-orange-100"
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Manage</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

              {!isLoading && visiblePartners.length === 0 && (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-sm font-medium text-slate-400"
                  >
                    No partners found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-auto border-t border-slate-100 bg-white px-6 py-3">
          {data && (
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              pageSize={PAGE_SIZE}
              totalItems={data.total}
              itemsCount={data.items.length}
              onPageChange={setPage}
            />
          )}
        </div>
      </div>

      {selectedPartner && (
        <>
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
            <div className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Partner Details
                </h3>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => {
                    setSelectedPartnerId(null);
                  }}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-lg font-bold text-[#ff8c00]">
                  {(selectedPartner.fullName || selectedPartner.name)
                    .charAt(0)
                    .toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-slate-900">
                    {selectedPartner.fullName || selectedPartner.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {selectedPartner.email}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    selectedPartner.onlineStatus
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      selectedPartner.onlineStatus
                        ? "bg-emerald-500"
                        : "bg-slate-400"
                    }`}
                  />
                  {selectedPartner.onlineStatus ? "Online" : "Offline"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <DetailRow label="Phone" value={selectedPartner.phone} />
                <DetailRow
                  label="Alternate Phone"
                  value={selectedPartner.alternatePhone ?? "—"}
                />
                <DetailRow
                  label="Experience"
                  value={`${selectedPartner.experienceYears} years`}
                />
                <DetailRow
                  label="Completed Jobs"
                  value={String(selectedPartner.completedJobs)}
                />
                <DetailRow
                  label="Rating"
                  value={
                    <span className="flex items-center gap-1">
                      <Star
                        size={12}
                        className="fill-amber-400 text-amber-400"
                      />{" "}
                      {selectedPartner.averageRating} (
                      {selectedPartner.totalReviews})
                    </span>
                  }
                />
                <DetailRow
                  label="Commission"
                  value={`${selectedPartner.commissionPercentage}%`}
                />
                <DetailRow
                  label="Approval"
                  value={
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-bold capitalize ${
                        approvalBadgeClass[selectedPartner.approvalStatus] ??
                        "border-slate-200 bg-slate-100 text-slate-700"
                      }`}
                    >
                      {selectedPartner.approvalStatus}
                    </span>
                  }
                />
                <DetailRow
                  label="Status"
                  value={
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-bold capitalize ${
                        statusBadgeClass[selectedPartner.status] ??
                        "border-slate-200 bg-slate-100 text-slate-700"
                      }`}
                    >
                      {selectedPartner.status}
                    </span>
                  }
                />
              </div>

              {partnerBio !== null &&
                partnerBio !== undefined &&
                partnerBio !== "" && (
                  <div className="space-y-1 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Bio
                    </p>
                    <p className="text-xs font-medium text-slate-700">
                      {partnerBio}
                    </p>
                  </div>
                )}

              <PartnerActions
                partnerId={selectedPartner.id}
                approvalStatus={selectedPartner.approvalStatus}
                status={selectedPartner.status}
              />

              <PartnerReviewsSection partnerId={selectedPartner.id} />

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setShowDocuments(true);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 py-2.5 text-xs font-bold text-[#e67300] transition hover:bg-orange-100"
                >
                  <FileCheck2 size={14} />
                  <span>KYC Documents</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPartnerId(null);
                  }}
                  className="rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
          {showDocuments && (
            <PartnerDocumentsDialog
              partnerId={selectedPartner.id}
              onClose={() => {
                setShowDocuments(false);
              }}
            />
          )}
        </>
      )}
    </div>
  );
};

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="space-y-0.5 rounded-xl border border-slate-100 bg-slate-50/50 p-2.5">
    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
      {label}
    </p>
    <div className="font-semibold text-slate-800">{value}</div>
  </div>
);

export default AdminPartnersTable;
