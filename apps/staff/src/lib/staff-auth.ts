import { z } from "zod";

export const staffLoginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
});

export type StaffLoginInput = z.input<typeof staffLoginSchema>;

export interface StaffSession {
  authenticated: boolean;
  email: string;
  signedInAt: string;
}

const SESSION_KEY = "staff_temp_auth_session_v1";

/**
 * Isolated Staff authentication helper.
 * Replace this temporary frontend session with `authClient.getSession()`
 * checking `session.data?.user.role === "staff"` once server-side staff auth is added.
 */
export function getStaffSession(): StaffSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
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
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function isStaffAuthenticated(): boolean {
  return getStaffSession()?.authenticated === true;
}

export async function signInStaff(
  input: StaffLoginInput,
): Promise<StaffSession> {
  const parsed = staffLoginSchema.parse(input);
  const session: StaffSession = {
    authenticated: true,
    email: parsed.email.trim().toLowerCase(),
    signedInAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  return await Promise.resolve(session);
}

export async function signOutStaff(): Promise<void> {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(SESSION_KEY);
  }
  await Promise.resolve();
}
