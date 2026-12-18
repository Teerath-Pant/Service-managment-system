import { authClient } from "@shared/lib/auth-client";
import { z } from "zod";

export const staffLoginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .pipe(z.email("Enter a valid email address")),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password cannot exceed 128 characters"),
});

export type StaffLoginInput = z.input<typeof staffLoginSchema>;

const LEGACY_SESSION_KEY = "staff_temp_auth_session_v1";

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

export async function signInStaff(input: StaffLoginInput) {
  const result = await authClient.signIn.email({
    email: input.email.trim(),
    password: input.password,
  });

  if (result.error) {
    throw new Error(errorMessage(result.error, "Invalid login credentials"));
  }

  return result.data;
}

export async function signOutStaff(): Promise<void> {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(LEGACY_SESSION_KEY);
  }
  await authClient.signOut();
}
