import { z } from "zod";

export const franchiseProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Franchise name must be at least 2 characters")
    .max(120),
  city: z.string().trim().min(2, "City is required").max(100),
  state: z.string().trim().min(2, "State is required").max(100),
  contactPhone: z
    .string()
    .trim()
    .min(10, "Enter a valid phone number")
    .max(20),
  contactEmail: z.email("Enter a valid contact email"),
  postalCodes: z
    .array(
      z
        .string()
        .trim()
        .min(4, "Postal code must be at least 4 characters")
        .max(12),
    )
    .min(1, "Add at least one service postal code")
    .max(100),
});

export type FranchiseProfileInput = z.input<typeof franchiseProfileSchema>;
export type FranchiseProfile = z.output<typeof franchiseProfileSchema>;

export const franchisePasswordChangeSchema = z
  .object({
    currentPassword: z
      .string()
      .min(8, "Current password must be at least 8 characters"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128),
    confirmPassword: z.string().min(8, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export type FranchisePasswordChangeInput = z.input<
  typeof franchisePasswordChangeSchema
>;
