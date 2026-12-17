import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import type { PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";
import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { throwApiNotConnected } from "@/apis/unconnected";
import type {
  FranchisePartner,
  FranchisePartnerDetails,
  FranchisePartnerFormInput,
  FranchisePartnerListParams,
} from "@/schema/partner.schema";

export const franchisePartnerKeys = {
  all: ["franchise", "partners"] as const,
  list: (params: FranchisePartnerListParams) =>
    [...franchisePartnerKeys.all, "list", params] as const,
  detail: (partnerId: string) =>
    [...franchisePartnerKeys.all, "detail", partnerId] as const,
};

export async function fetchFranchisePartners(
  _params: FranchisePartnerListParams,
): Promise<OffsetPaginationResult<FranchisePartner>> {
  return await Promise.reject(throwApiNotConnected("Partners list endpoint"));
}

export async function fetchFranchisePartnerDetails(
  _partnerId: string,
): Promise<FranchisePartnerDetails> {
  return await Promise.reject(
    throwApiNotConnected("Partner details endpoint"),
  );
}

export async function createFranchisePartner(
  _input: FranchisePartnerFormInput,
): Promise<FranchisePartner> {
  return await Promise.reject(
    throwApiNotConnected("Create partner endpoint"),
  );
}

export async function updateFranchisePartner(_input: {
  id: string;
  data: FranchisePartnerFormInput;
}): Promise<FranchisePartner> {
  return await Promise.reject(
    throwApiNotConnected("Update partner endpoint"),
  );
}

export async function updateFranchisePartnerStatus(_input: {
  partnerId: string;
  status: PartnerStatus;
}): Promise<void> {
  return await Promise.reject(
    throwApiNotConnected("Update partner status endpoint"),
  );
}

export async function updateFranchisePartnerApproval(_input: {
  partnerId: string;
  approvalStatus: PartnerApprovalStatus;
}): Promise<void> {
  return await Promise.reject(
    throwApiNotConnected("Update partner approval endpoint"),
  );
}

export async function toggleFranchisePartnerAvailability(_input: {
  partnerId: string;
  onlineStatus: boolean;
}): Promise<void> {
  return await Promise.reject(
    throwApiNotConnected("Toggle partner availability endpoint"),
  );
}

export async function verifyFranchisePartnerDocument(_input: {
  partnerId: string;
  documentId: string;
  verified: boolean;
  reason?: string;
}): Promise<void> {
  return await Promise.reject(
    throwApiNotConnected("Verify partner document endpoint"),
  );
}

export async function assignFranchisePartnerService(_input: {
  partnerId: string;
  serviceId: string;
}): Promise<void> {
  return await Promise.reject(
    throwApiNotConnected("Assign service to partner endpoint"),
  );
}

export const franchisePartnerQueries = {
  list: (params: FranchisePartnerListParams) =>
    queryOptions({
      queryKey: franchisePartnerKeys.list(params),
      queryFn: async () => await fetchFranchisePartners(params),
      enabled: false,
    }),
  detail: (partnerId: string) =>
    queryOptions({
      queryKey: franchisePartnerKeys.detail(partnerId),
      queryFn: async () => await fetchFranchisePartnerDetails(partnerId),
      enabled: false,
    }),
};

export const franchisePartnerMutations = {
  create: () =>
    mutationOptions({
      mutationFn: createFranchisePartner,
    }),
  update: () =>
    mutationOptions({
      mutationFn: updateFranchisePartner,
    }),
  updateStatus: () =>
    mutationOptions({
      mutationFn: updateFranchisePartnerStatus,
    }),
  updateApproval: () =>
    mutationOptions({
      mutationFn: updateFranchisePartnerApproval,
    }),
  toggleAvailability: () =>
    mutationOptions({
      mutationFn: toggleFranchisePartnerAvailability,
    }),
  verifyDocument: () =>
    mutationOptions({
      mutationFn: verifyFranchisePartnerDocument,
    }),
  assignService: () =>
    mutationOptions({
      mutationFn: assignFranchisePartnerService,
    }),
};
