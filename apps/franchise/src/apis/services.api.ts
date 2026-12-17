import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { throwApiNotConnected } from "@/apis/unconnected";
import type {
  FranchisePlatformService,
  FranchiseServiceCategory,
  FranchiseServiceFormInput,
  FranchiseServiceListParams,
  FranchiseServiceListing,
} from "@/schema/service.schema";

export const franchiseServiceKeys = {
  all: ["franchise", "services"] as const,
  categories: () => [...franchiseServiceKeys.all, "categories"] as const,
  platform: (params: FranchiseServiceListParams) =>
    [...franchiseServiceKeys.all, "platform", params] as const,
  listings: (params: FranchiseServiceListParams) =>
    [...franchiseServiceKeys.all, "listings", params] as const,
};

export async function fetchFranchiseServiceCategories(): Promise<
  FranchiseServiceCategory[]
> {
  return await Promise.reject(
    throwApiNotConnected("Service categories endpoint"),
  );
}

export async function fetchPlatformServices(
  _params: FranchiseServiceListParams,
): Promise<OffsetPaginationResult<FranchisePlatformService>> {
  return await Promise.reject(
    throwApiNotConnected("Available platform services endpoint"),
  );
}

export async function fetchFranchiseServiceListings(
  _params: FranchiseServiceListParams,
): Promise<OffsetPaginationResult<FranchiseServiceListing>> {
  return await Promise.reject(
    throwApiNotConnected("Franchise service listings endpoint"),
  );
}

export async function selectPlatformService(
  _platformServiceId: string,
): Promise<FranchiseServiceListing> {
  return await Promise.reject(
    throwApiNotConnected("Select platform service endpoint"),
  );
}

export async function createFranchiseServiceListing(
  _input: FranchiseServiceFormInput,
): Promise<FranchiseServiceListing> {
  return await Promise.reject(
    throwApiNotConnected("Create service listing endpoint"),
  );
}

export async function updateFranchiseServiceListing(_input: {
  id: string;
  data: FranchiseServiceFormInput;
}): Promise<FranchiseServiceListing> {
  return await Promise.reject(
    throwApiNotConnected("Update service listing endpoint"),
  );
}

export async function toggleFranchiseServiceListing(_input: {
  id: string;
  isActive: boolean;
}): Promise<void> {
  return await Promise.reject(
    throwApiNotConnected("Toggle service active status endpoint"),
  );
}

export const franchiseServiceQueries = {
  categories: () =>
    queryOptions({
      queryKey: franchiseServiceKeys.categories(),
      queryFn: fetchFranchiseServiceCategories,
      enabled: false,
    }),
  platformList: (params: FranchiseServiceListParams) =>
    queryOptions({
      queryKey: franchiseServiceKeys.platform(params),
      queryFn: async () => await fetchPlatformServices(params),
      enabled: false,
    }),
  listings: (params: FranchiseServiceListParams) =>
    queryOptions({
      queryKey: franchiseServiceKeys.listings(params),
      queryFn: async () => await fetchFranchiseServiceListings(params),
      enabled: false,
    }),
};

export const franchiseServiceMutations = {
  selectPlatform: () =>
    mutationOptions({
      mutationFn: selectPlatformService,
    }),
  createListing: () =>
    mutationOptions({
      mutationFn: createFranchiseServiceListing,
    }),
  updateListing: () =>
    mutationOptions({
      mutationFn: updateFranchiseServiceListing,
    }),
  toggleActive: () =>
    mutationOptions({
      mutationFn: toggleFranchiseServiceListing,
    }),
};
