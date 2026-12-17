import { rpc } from "@shared/lib/rpc";
import type { RPCClientOutputs } from "@shared/lib/rpc";
import type { PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";
import { mutationOptions } from "@tanstack/react-query";
import type {
  FranchisePartner,
  FranchisePartnerDetails,
  FranchisePartnerFormInput,
  FranchisePartnerListParams,
} from "@/schema/partner.schema";

export const franchisePartnerKeys = {
  all: ["franchise", "partners"] as const,
};

type ServerPartner = RPCClientOutputs["franchisePartners"]["list"]["items"][number];
type ServerDetails = RPCClientOutputs["franchisePartners"]["details"];

const toPartner = (p: ServerPartner): FranchisePartner => ({
  ...p,
  createdAt: p.createdAt.toISOString(),
});

const toDetails = (d: ServerDetails): FranchisePartnerDetails => ({
  partner: toPartner(d.partner),
  documents: d.documents.map((doc) => ({
    ...doc,
    updatedAt: doc.updatedAt.toISOString(),
  })),
  availability: d.availability,
  assignedServices: d.assignedServices.map((s) => ({
    ...s,
    assignedAt: s.assignedAt.toISOString(),
  })),
  earnings: d.earnings.map((e) => ({
    ...e,
    createdAt: e.createdAt.toISOString(),
  })),
});

export const franchisePartnerQueries = {
  list: (params: FranchisePartnerListParams) =>
    rpc.franchisePartners.list.queryOptions({
      input: {
        page: params.page,
        pageSize: params.pageSize,
        search: params.search,
        status: params.status === "all" ? undefined : params.status,
        approvalStatus:
          params.approvalStatus === "all" ? undefined : params.approvalStatus,
        online:
          params.availability === undefined || params.availability === "all"
            ? undefined
            : params.availability === "online",
      },
      select: (data) => ({ ...data, items: data.items.map(toPartner) }),
    }),
  detail: (partnerId: string) =>
    rpc.franchisePartners.details.queryOptions({
      input: { id: partnerId },
      select: toDetails,
    }),
};

// Partners join through the partner app with the franchise's pincode; the franchise
// reviews them here (approve, suspend, verify documents) and edits their profile.
export const franchisePartnerMutations = {
  update: () =>
    mutationOptions({
      mutationFn: async (input: { id: string; data: FranchisePartnerFormInput }) =>
        toPartner(
          await rpc.franchisePartners.update.call({
            id: input.id,
            fullName: input.data.fullName,
            phone: input.data.phone,
            alternatePhone: input.data.alternatePhone ?? null,
            bio: input.data.bio ?? null,
            experienceYears: input.data.experienceYears,
          })
        ),
    }),
  updateStatus: () =>
    mutationOptions({
      mutationFn: async (input: { partnerId: string; status: PartnerStatus }) =>
        await rpc.partners.profile.updateStatus.call(input),
    }),
  updateApproval: () =>
    mutationOptions({
      mutationFn: async (input: {
        partnerId: string;
        approvalStatus: PartnerApprovalStatus;
      }) => await rpc.partners.profile.updateApprovalStatus.call(input),
    }),
  toggleAvailability: () =>
    mutationOptions({
      mutationFn: async (input: { partnerId: string; onlineStatus: boolean }) =>
        await rpc.franchisePartners.setOnline.call({
          partnerId: input.partnerId,
          online: input.onlineStatus,
        }),
    }),
  verifyDocument: () =>
    mutationOptions({
      mutationFn: async (input: {
        partnerId: string;
        documentId: string;
        verified: boolean;
        reason?: string;
      }) =>
        await rpc.partners.profile.verifyDocument.call({
          documentId: input.documentId,
          verified: input.verified,
          reason: input.reason,
        }),
    }),
  assignService: () =>
    mutationOptions({
      mutationFn: async (input: { partnerId: string; serviceId: string }) =>
        await rpc.franchisePartners.assignService.call({
          partnerId: input.partnerId,
          packageId: input.serviceId,
        }),
    }),
};
