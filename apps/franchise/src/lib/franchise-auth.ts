import { franchiseLoginSchema } from "@/schema/auth.schema";
import type {
  FranchiseAuthSession,
  FranchiseLoginInput,
} from "@/schema/auth.schema";

const SESSION_STORAGE_KEY = "franchise_temp_auth_session_v1";

/**
 * Isolated temporary frontend authentication helper.
 * Replace these functions with real backend authentication calls when ready.
 */
export function getFranchiseSession(): FranchiseAuthSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (raw === null || raw === "") {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "authenticated" in parsed &&
      parsed.authenticated === true &&
      "email" in parsed &&
      typeof parsed.email === "string" &&
      parsed.email.length > 0
    ) {
      return {
        authenticated: true,
        email: parsed.email,
        signedInAt:
          "signedInAt" in parsed && typeof parsed.signedInAt === "string"
            ? parsed.signedInAt
            : new Date().toISOString(),
        mode: "temporary_frontend",
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function isFranchiseAuthenticated(): boolean {
  return getFranchiseSession()?.authenticated === true;
}

export async function signInFranchiseTemp(
  input: FranchiseLoginInput,
): Promise<FranchiseAuthSession> {
  const parsed = franchiseLoginSchema.parse(input);
  const session: FranchiseAuthSession = {
    authenticated: true,
    email: parsed.email.trim().toLowerCase(),
    signedInAt: new Date().toISOString(),
    mode: "temporary_frontend",
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  }

  return await Promise.resolve(session);
}

export async function signOutFranchise(): Promise<void> {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
  }
  await Promise.resolve();
}
