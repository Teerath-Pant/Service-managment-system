import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Eye, Search, Loader2, X, Star, Briefcase } from "lucide-react";
import { PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { KycStatusBadge } from "@shared/components/kyc-badge";

import PartnerActions from "@/components/admin/users/partner-actions";
import { PlatformCommission } from "@/components/admin/users/commission-editor";
import PartnerDocumentsDialog from "@/components/admin/users/partner-documents-dialog";

const PAGE_SIZE = 10;

const approvalBadgeClass: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-700",
  suspended: "bg-rose-100 text-rose-800",
};

const statusBadgeClass: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700",
  inactive: "bg-slate-100 text-slate-600",
  blocked: "bg-rose-100 text-rose-800",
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

  const selectedPartner = data?.items.find((p) => p.id === selectedPartnerId);

  return (
    <div className="bg-white shadow-sm rounded-xl border border-gray-100 overflow-hidden flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-100 space-y-3">
        <PlatformCommission />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative sm:max-w-xs w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm placeholder-gray-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              placeholder="Search this page by name or email..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              className="flex-1 sm:max-w-34 sm:flex-none pl-3 pr-8 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              value={approvalFilter}
              // onChange={(e) => {
              //   setApprovalFilter(e.target.value);
              //   setPage(1);
              // }}
              // onChange={(e) => {
              //   setApprovalFilter(
              //     e.target.value as
              //       | (typeof PartnerApprovalStatus.values)[number]
              //       | "All",
              //   );
              //   setPage(1);
              // }}
              onChange={(e) => {
                const { value } = e.target;
                if (isPartnerApprovalStatus(value)) {
                  setApprovalFilter(value);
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
              className="flex-1 sm:max-w-30 sm:flex-none pl-3 pr-8 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              value={statusFilter}
              // onChange={(e) => {
              //   setStatusFilter(e.target.value);
              //   setPage(1);
              // }}
              // onChange={(e) => {
              //   setStatusFilter(
              //     e.target.value as
              //       | (typeof PartnerStatus.values)[number]
              //       | "All",
              //   );
              //   setPage(1);
              // }}
              onChange={(e) => {
                const { value } = e.target;
                if (isPartnerStatus(value)) {
                  setStatusFilter(value);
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
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                Name
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                Email
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                Phone
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                Rating
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                Approval
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                KYC
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500">
                Status
              </th>
              <th className="py-4 px-6 font-medium text-sm text-gray-500 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {isLoading && (
              <tr>
                <td
                  colSpan={8}
                  className="py-10 text-center text-sm text-gray-400"
                >
                  <div className="flex flex-col items-center justify-center gap-2">
                    <Loader2 size={20} className="animate-spin text-gray-300" />
                    <span>Loading partners...</span>
                  </div>
                </td>
              </tr>
            )}

            {!isLoading &&
              visiblePartners.map((partner) => (
                <tr
                  key={partner.id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
                  <td className="py-4 px-6">
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded-full bg-orange-100 text-[#ff8c00] flex items-center justify-center font-bold text-xs shrink-0">
                        {partner.name.charAt(0)}
                      </div>
                      <span className="font-medium text-[#1f2937] text-sm">
                        {partner.fullName || partner.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">
                    {partner.email}
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">
                    {partner.phone}
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600">
                    ★ {partner.averageRating} ({partner.totalReviews})
                  </td>
                  <td className="py-4 px-6 text-sm">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        approvalBadgeClass[partner.approvalStatus] ??
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {partner.approvalStatus}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm">
                    <KycStatusBadge status={partner.kycStatus} />
                  </td>
                  <td className="py-4 px-6 text-sm">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        statusBadgeClass[partner.status] ??
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {partner.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-sm text-right">
                    <div className="flex items-center justify-end">
                      <button
                        aria-label="View details"
                        onClick={() => {
                          setSelectedPartnerId(partner.id);
                        }}
                        className="inline-flex items-center px-3 py-1.5 text-sm font-medium text-[#ff8c00] bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

            {!isLoading && visiblePartners.length === 0 && (
              <tr>
                <td
                  colSpan={8}
                  className="py-8 text-center text-gray-500 text-sm"
                >
                  No partners found matching your criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="px-4 py-2 border-t border-gray-100 bg-white mt-auto">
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

      {/* View Details Modal — self-contained, no separate detail route/API needed */}
      {selectedPartner && (
        <>
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-800">
                  Partner Details
                </h3>
                <button
                  onClick={() => {
                    setSelectedPartnerId(null);
                  }}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-orange-100 text-[#ff8c00] flex items-center justify-center font-bold text-lg shrink-0">
                  {selectedPartner.name.charAt(0)}
                </div>
                <div>
                  <p className="font-bold text-slate-800">
                    {selectedPartner.fullName || selectedPartner.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {selectedPartner.email}
                  </p>
                </div>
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
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        approvalBadgeClass[selectedPartner.approvalStatus] ??
                        "bg-gray-100 text-gray-700"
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
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        statusBadgeClass[selectedPartner.status] ??
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {selectedPartner.status}
                    </span>
                  }
                />
                <DetailRow
                  label="Online"
                  value={
                    <span className="flex items-center gap-1">
                      <Briefcase size={12} />{" "}
                      {selectedPartner.onlineStatus ? "Online" : "Offline"}
                    </span>
                  }
                />
              </div>
              <PartnerActions
                partnerId={selectedPartner.id}
                approvalStatus={selectedPartner.approvalStatus}
                status={selectedPartner.status}
              />

              <button
                onClick={() => {
                  setShowDocuments(true);
                }}
                className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 py-2.5 rounded-xl transition"
              >
                View KYC Documents
              </button>

              <button
                onClick={() => {
                  setSelectedPartnerId(null);
                }}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-sm transition"
              >
                Close
              </button>
            </div>
          </div>
          {showDocuments && selectedPartner !== null && (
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
  <div className="space-y-0.5">
    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
      {label}
    </p>
    <div className="font-medium text-slate-700">{value}</div>
  </div>
);

export default AdminPartnersTable;
