import { z } from "zod";

export const franchiseProfileSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(120),
  logo: z.string().nullable().optional(),
  contactEmail: z.email("Enter a valid contact email"),
  contactPhone: z
    .string()
    .trim()
    .min(10, "Enter a valid phone number")
    .max(15),
  alternatePhone: z.string().trim().max(15).optional(),
  addressLine1: z.string().trim().min(5, "Street address is required").max(200),
  addressLine2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  postalCode: z.string().trim().min(4, "Postal code is required").max(12),
  serviceAreas: z.array(z.string().trim().min(2)).max(30),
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
