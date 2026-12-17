import type { PartnerProfileListOutput } from "@repo/schemas/partner-profile";
import {
  PartnerApprovalStatus,
  PartnerStatus,
  StaffPermission,
} from "@repo/shared/enums";
import { KycStatusBadge } from "@shared/components/kyc-badge";
import Pagination from "@shared/components/pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Briefcase,
  Check,
  FileCheck2,
  Loader2,
  Power,
  Search,
  ShieldAlert,
  ShieldBan,
  Star,
  X,
} from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/staff/shared/page-header";
import { useStaffContext } from "@/hooks/use-staff-context";

const PAGE_SIZE = 10;

const approvalBadgeClass: Record<PartnerApprovalStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200/70",
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  rejected: "bg-rose-50 text-rose-700 border-rose-200/70",
  suspended: "bg-rose-100 text-rose-800 border-rose-200",
};

const statusBadgeClass: Record<PartnerStatus, string> = {
  active: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
  inactive: "bg-slate-100 text-slate-600 border-slate-200",
  blocked: "bg-rose-100 text-rose-800 border-rose-200",
};

const approvalFilters: {
  value: "all" | PartnerApprovalStatus;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: PartnerApprovalStatus.pending, label: "Pending KYC" },
  { value: PartnerApprovalStatus.approved, label: "Approved" },
  { value: PartnerApprovalStatus.rejected, label: "Rejected" },
  { value: PartnerApprovalStatus.suspended, label: "Suspended" },
];

function DocumentImages({ documentId }: { documentId: string }) {
  const { data, isLoading, isError } = useQuery(
    rpc.partners.profile.getDocumentImageUrls.queryOptions({
      input: { id: documentId },
      staleTime: 4 * 60 * 1000,
    }),
  );

  if (isLoading) {
    return <Loader2 size={16} className="animate-spin text-slate-400" />;
  }
  if (isError || !data) {
    return <p className="text-xs text-rose-600">Could not load images</p>;
  }

  const sides = [
    { label: "Front", url: data.front },
    ...(data.back === null ? [] : [{ label: "Back", url: data.back }]),
  ];

  return (
    <div className="grid grid-cols-2 gap-2">
      {sides.map((side) => (
        <a key={side.label} href={side.url} target="_blank" rel="noreferrer">
          <img
            src={side.url}
            alt={`${side.label} of document`}
            className="h-32 w-full rounded-lg border border-slate-200 object-cover"
          />
          <span className="text-[10px] font-bold uppercase text-slate-400">
            {side.label}
          </span>
        </a>
      ))}
    </div>
  );
}

const getDocStatus = (doc: {
  verified: boolean;
  rejectionReason: string | null;
}) => {
  if (doc.verified) {
    return {
      label: "Verified",
      cls: "bg-emerald-50 text-emerald-700",
    };
  }
  if (doc.rejectionReason === null) {
    return {
      label: "Pending",
      cls: "bg-amber-50 text-amber-700",
    };
  }
  return {
    label: "Rejected",
    cls: "bg-rose-50 text-rose-700",
  };
};

function PartnerDocumentsDialog({
  partner,
  canVerify,
  approvalPending,
  onApprovePartner,
  onRejectPartner,
  onClose,
}: {
  partner: PartnerProfileListOutput;
  canVerify: boolean;
  approvalPending: boolean;
  onApprovePartner: (partnerId: string) => void;
  onRejectPartner: (partnerId: string) => void;
  onClose: () => void;
}) {
  const queryClient = useQueryClient();
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const docsQuery = rpc.partners.profile.listDocumentsByPartnerId.queryOptions({
    input: { partnerId: partner.id },
  });
  const { data: documents, isLoading } = useQuery(docsQuery);

  const verifyMutation = useMutation(
    rpc.partners.profile.verifyDocument.mutationOptions({
      meta: { successMessage: "Document status updated" },
      onSuccess: async () => {
        setRejectingId(null);
        setReason("");
        await queryClient.invalidateQueries({ queryKey: docsQuery.queryKey });
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.profile.listAll.key(),
        });
      },
    }),
  );

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="max-h-[85vh] overflow-y-auto bg-white sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-bold text-slate-900">
            KYC Review Workbench — {partner.fullName}
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            {partner.email} · {partner.phone} · {partner.experienceYears} yrs
            exp
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex items-center justify-center py-8 text-xs text-slate-400">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#ff8c00]" />
            Loading documents...
          </div>
        )}

        {!isLoading && (!documents || documents.length === 0) && (
          <p className="py-8 text-center text-xs font-medium text-slate-400">
            No KYC documents uploaded yet.
          </p>
        )}

        {!isLoading && documents && documents.length > 0 && (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {documents.map((doc) => {
              const docStatus = getDocStatus(doc);
              return (
                <div
                  key={doc.id}
                  className="space-y-3 rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase text-slate-700">
                        {doc.documentType.replaceAll("_", " ")}
                      </p>
                      <p className="font-mono text-xs text-slate-500">
                        {doc.documentNumber}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${docStatus.cls}`}
                    >
                      {docStatus.label}
                    </span>
                  </div>

                <DocumentImages documentId={doc.id} />

                {doc.rejectionReason !== null && (
                  <p className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs text-rose-700">
                    Reason: {doc.rejectionReason}
                  </p>
                )}

                {canVerify && rejectingId === doc.id && (
                  <div className="space-y-2 border-t border-slate-100 pt-2">
                    <input
                      type="text"
                      value={reason}
                      onChange={(e) => {
                        setReason(e.target.value);
                      }}
                      placeholder="Enter reason for rejection..."
                      className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs focus:border-[#ff8c00] focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRejectingId(null);
                          setReason("");
                        }}
                        className="rounded-lg px-2.5 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={verifyMutation.isPending || !reason.trim()}
                        onClick={() => {
                          verifyMutation.mutate({
                            documentId: doc.id,
                            verified: false,
                            reason: reason.trim(),
                          });
                        }}
                        className="rounded-lg bg-rose-600 px-3 py-1 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                      >
                        Confirm Reject
                      </button>
                    </div>
                  </div>
                )}

                {canVerify && rejectingId !== doc.id && !doc.verified && (
                  <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-2">
                    <button
                      type="button"
                      disabled={verifyMutation.isPending}
                      onClick={() => {
                        setRejectingId(doc.id);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                    >
                      <X size={12} /> Reject
                    </button>
                    <button
                      type="button"
                      disabled={verifyMutation.isPending}
                      onClick={() => {
                        verifyMutation.mutate({
                          documentId: doc.id,
                          verified: true,
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <Check size={12} /> Verify Document
                    </button>
                  </div>
                )}
              </div>
              );
            })}
          </div>
        )}

        {canVerify &&
          partner.approvalStatus === PartnerApprovalStatus.pending && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <p className="text-xs font-medium text-slate-500">
                Complete partner onboarding once documents look valid.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={approvalPending}
                  onClick={() => {
                    onRejectPartner(partner.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-100 disabled:opacity-50"
                >
                  <X size={14} /> Reject Partner
                </button>
                <button
                  type="button"
                  disabled={approvalPending}
                  onClick={() => {
                    onApprovePartner(partner.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Check size={14} /> Approve Partner
                </button>
              </div>
            </div>
          )}
      </DialogContent>
    </Dialog>
  );
}

export default function PartnersTable() {
  const { hasPermission } = useStaffContext();
  const canViewPartners = hasPermission(
    StaffPermission.manage_partners,
    StaffPermission.verify_partners,
  );
  const canVerify = hasPermission(
    StaffPermission.verify_partners,
    StaffPermission.manage_partners,
  );
  const canManageStatus = hasPermission(
    StaffPermission.manage_partners,
    StaffPermission.verify_partners,
  );

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [approvalFilter, setApprovalFilter] = useState<
    "all" | PartnerApprovalStatus
  >("all");
  const [docsTarget, setDocsTarget] = useState<PartnerProfileListOutput | null>(
    null,
  );

  const queryClient = useQueryClient();

  const partnersQuery = useQuery(
    rpc.partners.profile.listAll.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(approvalFilter === "all"
          ? {}
          : { approvalStatus: approvalFilter }),
      },
      enabled: canViewPartners,
    }),
  );

  const pendingQueueQuery = useQuery(
    rpc.partners.profile.listAll.queryOptions({
      input: {
        page: 1,
        pageSize: 6,
        approvalStatus: PartnerApprovalStatus.pending,
      },
      enabled: canVerify,
    }),
  );

  const approvalMutation = useMutation(
    rpc.partners.profile.updateApprovalStatus.mutationOptions({
      meta: { successMessage: "Partner approval updated" },
      onSuccess: async () => {
        setDocsTarget(null);
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.profile.listAll.key(),
        });
      },
    }),
  );

  const statusMutation = useMutation(
    rpc.partners.profile.updateStatus.mutationOptions({
      meta: { successMessage: "Partner status updated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.profile.listAll.key(),
        });
      },
    }),
  );

  if (!canViewPartners) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-8 text-center">
        <ShieldAlert className="mx-auto mb-2 h-8 w-8 text-amber-600" />
        <p className="text-sm font-bold text-slate-800">
          Partner Management Permission Required
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Ask your Franchise Owner to enable &ldquo;Partners&rdquo; or
          &ldquo;Verify Partner KYC&rdquo; permission for your account.
        </p>
      </div>
    );
  }

  const rawItems = partnersQuery.data?.items ?? [];
  const total = partnersQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pendingQueue = pendingQueueQuery.data?.items ?? [];
  const pendingQueueTotal = pendingQueueQuery.data?.total ?? 0;

  const term = search.trim().toLowerCase();
  const visibleItems =
    term === ""
      ? rawItems
      : rawItems.filter(
          (p) =>
            p.fullName.toLowerCase().includes(term) ||
            p.email.toLowerCase().includes(term) ||
            p.phone.toLowerCase().includes(term),
        );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Briefcase}
        title="Service Partners"
        description="Manage franchise service professionals, review KYC documents, and control partner status."
        badge={
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
            {total} {total === 1 ? "partner" : "partners"}
          </span>
        }
        actions={
          canVerify && pendingQueueTotal > 0 ? (
            <button
              type="button"
              onClick={() => {
                setApprovalFilter(PartnerApprovalStatus.pending);
                setPage(1);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 ring-1 ring-amber-200 transition hover:bg-amber-100"
            >
              <FileCheck2 size={14} />
              Verification Queue ({pendingQueueTotal})
            </button>
          ) : undefined
        }
      />

      {canVerify && pendingQueue.length > 0 && (
        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-4 shadow-xs">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Pending Verification Queue ({pendingQueueTotal})
              </h2>
              <p className="text-xs text-slate-500">
                Open a partner to inspect all KYC documents and approve on one
                screen.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pendingQueue.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-amber-200/60 bg-white px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {p.fullName}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">
                    {p.phone} · KYC: {p.kycStatus}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setDocsTarget(p);
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#ff8c00] px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#e67e00]"
                >
                  <FileCheck2 size={12} /> Review KYC
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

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
            }}
            placeholder="Filter page by name, email, or phone..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3.5 pl-10 text-sm text-slate-800 placeholder-slate-400 focus:border-[#ff8c00] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {approvalFilters.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => {
                setApprovalFilter(f.value);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                approvalFilter === f.value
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
                <th className="px-6 py-3.5">Partner</th>
                <th className="px-6 py-3.5">Approval &amp; KYC</th>
                <th className="px-6 py-3.5">Rating &amp; Jobs</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {partnersQuery.isLoading && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
                    <span className="text-xs font-medium">
                      Loading partners...
                    </span>
                  </td>
                </tr>
              )}
              {!partnersQuery.isLoading && visibleItems.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-sm font-medium text-slate-400"
                  >
                    No franchise partners found.
                  </td>
                </tr>
              )}
              {!partnersQuery.isLoading &&
                visibleItems.map((partner) => (
                  <tr
                    key={partner.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-900">
                        {partner.fullName}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {partner.email} · {partner.phone}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {partner.experienceYears} yrs exp ·{" "}
                        {partner.onlineStatus ? "Online" : "Offline"}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${approvalBadgeClass[partner.approvalStatus]}`}
                        >
                          {partner.approvalStatus}
                        </span>
                        <KycStatusBadge status={partner.kycStatus} />
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-xs font-bold text-slate-700">
                        <Star
                          size={13}
                          className="fill-amber-400 text-amber-500"
                        />
                        <span>{partner.averageRating}</span>
                        <span className="font-normal text-slate-400">
                          ({partner.totalReviews})
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {partner.completedJobs} completed jobs
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${statusBadgeClass[partner.status]}`}
                      >
                        {partner.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setDocsTarget(partner);
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-[#ff8c00]"
                        >
                          <FileCheck2 size={13} /> KYC
                        </button>

                        {canVerify &&
                          partner.approvalStatus ===
                            PartnerApprovalStatus.pending && (
                            <>
                              <button
                                type="button"
                                disabled={approvalMutation.isPending}
                                onClick={() => {
                                  approvalMutation.mutate({
                                    partnerId: partner.id,
                                    approvalStatus:
                                      PartnerApprovalStatus.approved,
                                  });
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                              >
                                <Check size={12} /> Approve
                              </button>
                              <button
                                type="button"
                                disabled={approvalMutation.isPending}
                                onClick={() => {
                                  approvalMutation.mutate({
                                    partnerId: partner.id,
                                    approvalStatus:
                                      PartnerApprovalStatus.rejected,
                                  });
                                }}
                                className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-100"
                              >
                                <X size={12} /> Reject
                              </button>
                            </>
                          )}

                        {canManageStatus &&
                          partner.approvalStatus ===
                            PartnerApprovalStatus.approved && (
                            <button
                              type="button"
                              disabled={statusMutation.isPending}
                              onClick={() => {
                                statusMutation.mutate({
                                  partnerId: partner.id,
                                  status:
                                    partner.status === PartnerStatus.active
                                      ? PartnerStatus.inactive
                                      : PartnerStatus.active,
                                });
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                            >
                              {partner.status === PartnerStatus.active ? (
                                <>
                                  <ShieldBan size={12} /> Deactivate
                                </>
                              ) : (
                                <>
                                  <Power size={12} /> Activate
                                </>
                              )}
                            </button>
                          )}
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
            itemsCount={rawItems.length}
            onPageChange={setPage}
          />
        </div>
      </div>

      {docsTarget !== null && (
        <PartnerDocumentsDialog
          partner={docsTarget}
          canVerify={canVerify}
          approvalPending={approvalMutation.isPending}
          onApprovePartner={(partnerId) => {
            approvalMutation.mutate({
              partnerId,
              approvalStatus: PartnerApprovalStatus.approved,
            });
          }}
          onRejectPartner={(partnerId) => {
            approvalMutation.mutate({
              partnerId,
              approvalStatus: PartnerApprovalStatus.rejected,
            });
          }}
          onClose={() => {
            setDocsTarget(null);
          }}
        />
      )}
    </div>
  );
}
