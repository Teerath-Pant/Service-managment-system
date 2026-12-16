import { authClient } from "@shared/lib/auth-client";
import type { FranchiseLoginInput } from "@/schema/auth.schema";

const LEGACY_STORAGE_KEY = "franchise_temp_auth_session_v1";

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

export async function signInFranchise(input: FranchiseLoginInput) {
  const result = await authClient.signIn.email({
    email: input.email.trim(),
    password: input.password,
  });

  if (result.error) {
    throw new Error(errorMessage(result.error, "Sign in failed"));
  }

  return result.data;
}

export async function signOutFranchise(): Promise<void> {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  }
  await authClient.signOut();
}
