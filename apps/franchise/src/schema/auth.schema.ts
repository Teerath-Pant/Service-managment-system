import { z } from "zod";

export const franchiseLoginSchema = z.object({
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

export type FranchiseLoginInput = z.input<typeof franchiseLoginSchema>;
export type FranchiseLoginParsed = z.output<typeof franchiseLoginSchema>;

export interface FranchiseAuthSession {
  authenticated: boolean;
  email: string;
  name?: string;
  role?: string;
}
