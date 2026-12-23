import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Briefcase,
  CalendarClock,
  CheckCircle2,
  FileCheck2,
  IndianRupee,
  Layers,
  Mail,
  Phone,
  Plus,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import {
  franchisePartnerKeys,
  franchisePartnerMutations,
  franchisePartnerQueries,
} from "@/apis/partners.api";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { FranchiseModal } from "@/components/shared/franchise-modal";
import {
  EarningsStatusBadge,
  KycStatusBadge,
  PartnerApprovalBadge,
  PartnerStatusBadge,
} from "@/components/shared/status-badges";
import type { FranchisePartner } from "@/schema/partner.schema";

type DetailTab = "overview" | "documents" | "services" | "earnings";

interface PartnerDetailsModalProps {
  partner: FranchisePartner;
  onEdit: (partner: FranchisePartner) => void;
  onClose: () => void;
}

export function PartnerDetailsModal({
  partner,
  onEdit,
  onClose,
}: PartnerDetailsModalProps) {
  const [tab, setTab] = useState<DetailTab>("overview");
  const [serviceIdInput, setServiceIdInput] = useState("");

  const { data: details, isLoading } = useQuery(
    franchisePartnerQueries.detail(partner.id),
  );

  const queryClient = useQueryClient();
  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: franchisePartnerKeys.all });
    await queryClient.invalidateQueries({ queryKey: rpc.franchisePartners.key() });
  };
  const toggleAvailability = useMutation({
    ...franchisePartnerMutations.toggleAvailability(),
    onSuccess: refresh,
  });
  const verifyDocument = useMutation({
    ...franchisePartnerMutations.verifyDocument(),
    meta: { successMessage: "Document updated" },
    onSuccess: refresh,
  });
  const assignService = useMutation({
    ...franchisePartnerMutations.assignService(),
    meta: { successMessage: "Service assigned" },
    onSuccess: async () => {
      setServiceIdInput("");
      await refresh();
    },
  });
  const setApproval = useMutation({
    ...franchisePartnerMutations.updateApproval(),
    meta: { successMessage: "Approval updated" },
    onSuccess: refresh,
  });
  const setStatus = useMutation({
    ...franchisePartnerMutations.updateStatus(),
    meta: { successMessage: "Status updated" },
    onSuccess: refresh,
  });
  // Services this franchise can give a partner: the platform's plus its own.
  const { data: packages } = useQuery(
    rpc.services.packages.list.queryOptions({ input: { page: 1, pageSize: 100 } }),
  );

  const activePartner = details?.partner ?? partner;
  const documents = details?.documents ?? [];
  const availability = details?.availability ?? [];
  const assignedServices = details?.assignedServices ?? [];
  const earnings = details?.earnings ?? [];

  const tabs: { id: DetailTab; label: string }[] = [
    { id: "overview", label: "Profile & Availability" },
    { id: "documents", label: "Documents & KYC" },
    { id: "services", label: "Assigned Services" },
    { id: "earnings", label: "Earnings" },
  ];

  return (
    <FranchiseModal
      title={activePartner.fullName}
      subtitle="Partner profile, verification documents, availability, assigned services, and earnings"
      maxWidthClass="max-w-3xl"
      onClose={onClose}
    >
      <div className="space-y-5">
        {/* Status (what the partner is) and Actions (what you can do), kept apart. */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/70">
          <div className="space-y-2.5 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Status
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-slate-500">Account</p>
                <PartnerStatusBadge status={activePartner.status} />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-slate-500">Approval</p>
                <PartnerApprovalBadge status={activePartner.approvalStatus} />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-slate-500">KYC</p>
                <KycStatusBadge status={activePartner.kycStatus} />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-semibold text-slate-500">Availability</p>
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                    activePartner.onlineStatus
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-slate-200 bg-white text-slate-500"
                  }`}
                >
                  {activePartner.onlineStatus ? "Online" : "Offline"}
                </span>
              </div>
            </div>
          </div>
          <div className="space-y-2.5 border-t border-slate-200/80 bg-white/60 p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Actions
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {/* Joining needs no approval; only a suspended partner is let back in. */}
              {activePartner.approvalStatus === "suspended" && (
                <button
                  type="button"
                  disabled={setApproval.isPending}
                  onClick={() => {
                    setApproval.mutate({
                      partnerId: activePartner.id,
                      approvalStatus: "approved",
                    });
                  }}
                  className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  Re-approve
                </button>
              )}
              {activePartner.approvalStatus === "approved" && (
                <button
                  type="button"
                  disabled={setApproval.isPending}
                  onClick={() => {
                    setApproval.mutate({
                      partnerId: activePartner.id,
                      approvalStatus: "suspended",
                    });
                  }}
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                >
                  Suspend
                </button>
              )}
              <button
                type="button"
                disabled={setStatus.isPending}
                onClick={() => {
                  setStatus.mutate({
                    partnerId: activePartner.id,
                    status: activePartner.status === "active" ? "inactive" : "active",
                  });
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {activePartner.status === "active" ? "Deactivate" : "Activate"}
              </button>
              <button
                type="button"
                disabled={toggleAvailability.isPending}
                onClick={() => {
                  toggleAvailability.mutate({
                    partnerId: activePartner.id,
                    onlineStatus: !activePartner.onlineStatus,
                  });
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {activePartner.onlineStatus ? "Set Offline" : "Set Online"}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(activePartner);
                }}
                className="rounded-xl bg-[#ff8c00] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#e67e00]"
              >
                Edit Partner
              </button>
            </div>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-3">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                tab === item.id
                  ? "bg-orange-50 text-[#e67300] ring-1 ring-orange-200"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {isLoading && <LoadingState label="Loading partner details…" />}

        {!isLoading && tab === "overview" && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 p-3.5 text-xs">
                <p className="font-bold uppercase tracking-wider text-slate-400">
                  Contact Information
                </p>
                <div className="mt-2.5 space-y-2 text-slate-700">
                  <p className="flex items-center gap-2 font-semibold">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span>{activePartner.email}</span>
                  </p>
                  <p className="flex items-center gap-2 font-semibold">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span>{activePartner.phone}</span>
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200/80 p-3.5 text-xs">
                <p className="font-bold uppercase tracking-wider text-slate-400">
                  Experience &amp; Rating
                </p>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  <div>
                    <p className="text-slate-400">Experience</p>
                    <p className="font-bold text-slate-800">
                      {activePartner.experienceYears} yrs
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Completed</p>
                    <p className="font-bold text-slate-800">
                      {activePartner.completedJobs}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-400">Rating</p>
                    <p className="font-bold text-slate-800">
                      {activePartner.averageRating} ({activePartner.totalReviews})
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/80 p-4">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Weekly Availability Schedule
              </h4>
              {availability.length === 0 ? (
                <EmptyState
                  compact
                  icon={CalendarClock}
                  title="No Availability Slots Configured"
                  description="Partner working hours and availability windows will appear here once synced."
                />
              ) : (
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {availability.map((slot) => (
                    <div
                      key={slot.dayOfWeek}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
                    >
                      <span className="font-bold capitalize text-slate-700">
                        {slot.dayOfWeek}
                      </span>
                      <span className="font-mono text-slate-500">
                        {slot.isAvailable
                          ? `${slot.startTime} - ${slot.endTime}`
                          : "Unavailable"}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {!isLoading && tab === "documents" && (
          <div>
            {documents.length === 0 ? (
              <EmptyState
                compact
                icon={FileCheck2}
                title="No KYC Documents Uploaded"
                description="Identity and verification documents submitted by this partner will appear here for review."
              />
            ) : (
              <div className="space-y-3">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 p-4"
                  >
                    <div>
                      <p className="text-xs font-bold uppercase text-slate-800">
                        {doc.documentType.replaceAll("_", " ")}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {doc.documentNumber}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={verifyDocument.isPending}
                        onClick={() => {
                          verifyDocument.mutate({
                            partnerId: activePartner.id,
                            documentId: doc.id,
                            verified: true,
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                      >
                        <CheckCircle2 size={13} />
                        <span>Verify</span>
                      </button>
                      <button
                        type="button"
                        disabled={verifyDocument.isPending}
                        onClick={() => {
                          verifyDocument.mutate({
                            partnerId: activePartner.id,
                            documentId: doc.id,
                            verified: false,
                            reason: "Document unclear",
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle size={13} />
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!isLoading && tab === "services" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
              <select
                aria-label="Service to assign"
                value={serviceIdInput}
                onChange={(e) => {
                  setServiceIdInput(e.target.value);
                }}
                className="min-w-48 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-orange-500 focus:outline-none"
              >
                <option value="">Choose a service to assign…</option>
                {packages?.items.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={
                  assignService.isPending || serviceIdInput.trim() === ""
                }
                onClick={() => {
                  assignService.mutate({
                    partnerId: activePartner.id,
                    serviceId: serviceIdInput.trim(),
                  });
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#e67e00] disabled:opacity-50"
              >
                <Plus size={13} />
                <span>Assign Service</span>
              </button>
            </div>

            {assignedServices.length === 0 ? (
              <EmptyState
                compact
                icon={Layers}
                title="No Services Assigned"
                description="Assign franchise service categories or packages to define which jobs this partner can fulfill."
              />
            ) : (
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80">
                {assignedServices.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-800">
                        {item.serviceName}
                      </p>
                      <p className="text-slate-400">{item.categoryName}</p>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-emerald-700">
                      {item.isActive ? "Active" : "Paused"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {!isLoading && tab === "earnings" && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Total Earned
                </p>
                <p className="mt-1 text-lg font-extrabold text-slate-900">
                  {activePartner.totalEarned || "—"}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Pending Payout
                </p>
                <p className="mt-1 text-lg font-extrabold text-[#e67300]">
                  {activePartner.pendingPayout || "—"}
                </p>
              </div>
            </div>

            {earnings.length === 0 ? (
              <EmptyState
                compact
                icon={IndianRupee}
                title="No Earnings Recorded"
                description="Completed job earnings and payout settlements for this partner will appear here."
              />
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200/80">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold uppercase text-slate-400">
                    <tr>
                      <th className="px-4 py-2.5">Booking #</th>
                      <th className="px-4 py-2.5">Service</th>
                      <th className="px-4 py-2.5">Net Earning</th>
                      <th className="px-4 py-2.5">Status</th>
                      <th className="px-4 py-2.5">Withdrawal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {earnings.map((row) => (
                      <tr key={row.id}>
                        <td className="px-4 py-2.5 font-mono font-bold text-slate-800">
                          {row.bookingNumber}
                        </td>
                        <td className="px-4 py-2.5 text-slate-600">
                          {row.serviceName}
                        </td>
                        <td className="px-4 py-2.5 font-bold text-slate-900">
                          ₹{row.netEarning}
                        </td>
                        <td className="px-4 py-2.5">
                          <EarningsStatusBadge status={row.status} />
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                              row.status === "reversed"
                                ? "bg-rose-50 text-rose-700"
                                : row.held
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {row.status === "reversed"
                              ? "Refunded"
                              : row.held
                                ? "On hold"
                                : "Withdrawable"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-end border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
          >
            <Briefcase size={13} />
            <span>Close</span>
          </button>
        </div>
      </div>
    </FranchiseModal>
  );
}
