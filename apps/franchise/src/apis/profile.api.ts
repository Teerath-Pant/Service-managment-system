import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";
import { mutationOptions } from "@tanstack/react-query";
import type { FranchisePasswordChangeInput } from "@/schema/profile.schema";

const errorMessage = (
  err: { message?: string; statusText?: string },
  fallback: string,
) => {
  if (err.message !== undefined && err.message !== "") {
    return err.message;
  }
  if (err.statusText !== undefined && err.statusText !== "") {
    return err.statusText;
  }
  return fallback;
};

export async function changeFranchisePassword(
  input: FranchisePasswordChangeInput,
): Promise<void> {
  const result = await authClient.changePassword({
    currentPassword: input.currentPassword,
    newPassword: input.newPassword,
    revokeOtherSessions: false,
  });

  if (result.error) {
    throw new Error(errorMessage(result.error, "Failed to update password"));
  }
}

export const franchiseProfileQueries = {
  business: () => rpc.franchises.getMy.queryOptions(),
};

export const franchiseProfileMutations = {
  updateBusiness: () =>
    rpc.franchises.updateMy.mutationOptions({
      meta: { successMessage: "Franchise profile updated" },
    }),
  changePassword: () =>
    mutationOptions({
      mutationFn: changeFranchisePassword,
      meta: { successMessage: "Password updated successfully" },
    }),
};
