import { mutationOptions, queryOptions } from "@tanstack/react-query";
import { throwApiNotConnected } from "@/apis/unconnected";
import type {
  FranchisePasswordChangeInput,
  FranchiseProfile,
  FranchiseProfileInput,
} from "@/schema/profile.schema";

export const franchiseProfileKeys = {
  all: ["franchise", "profile"] as const,
  business: () => [...franchiseProfileKeys.all, "business"] as const,
};

export async function fetchFranchiseProfile(): Promise<FranchiseProfile> {
  return await Promise.reject(
    throwApiNotConnected("Franchise business profile endpoint"),
  );
}

export async function updateFranchiseProfile(
  _input: FranchiseProfileInput,
): Promise<FranchiseProfile> {
  return await Promise.reject(
    throwApiNotConnected("Update franchise profile endpoint"),
  );
}

export async function changeFranchisePassword(
  _input: FranchisePasswordChangeInput,
): Promise<void> {
  return await Promise.reject(
    throwApiNotConnected("Update account password endpoint"),
  );
}

export const franchiseProfileQueries = {
  business: () =>
    queryOptions({
      queryKey: franchiseProfileKeys.business(),
      queryFn: fetchFranchiseProfile,
      enabled: false,
    }),
};

export const franchiseProfileMutations = {
  updateBusiness: () =>
    mutationOptions({
      mutationFn: updateFranchiseProfile,
    }),
  changePassword: () =>
    mutationOptions({
      mutationFn: changeFranchisePassword,
    }),
};
