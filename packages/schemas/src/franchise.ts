import { FranchiseStatus } from "@repo/shared/enums";
import { z } from "zod";

import { nonNegativeDecimalSchema } from "./decimal";
import { offsetPaginationInputSchema } from "./pagination";
import { postalCodeSchema } from "./postal-code";

const commissionSchema = nonNegativeDecimalSchema({
  fieldName: "Commission Percentage",
}).refine((value) => Number(value) <= 100, "Cannot be more than 100");

// Partner's share of a job for this franchise. Null = use the platform-wide share.
const partnerShareSchema = commissionSchema.nullable();

export const createFranchiseSchema = z.object({
  name: z.string().trim().min(2, "Franchise name is required").max(120),
  city: z.string().trim().min(2, "City is required").max(100),
  state: z.string().trim().min(2, "State is required").max(100),
  contactPhone: z
    .string()
    .trim()
    .min(10, "Enter a valid phone number")
    .max(20),
  contactEmail: z.email("Enter a valid contact email"),
  status: z.enum(FranchiseStatus.values).default(FranchiseStatus.active),
  commissionPercentage: commissionSchema.default("0"),
  partnerSharePercentage: partnerShareSchema.optional(),
  postalCodes: z
    .array(postalCodeSchema)
    .min(1, "Add at least one service postal code")
    .max(100),
  ownerName: z.string().trim().min(2, "Owner full name is required").max(120),
  ownerPhone: z
    .string()
    .trim()
    .min(10, "Enter a valid owner phone number")
    .max(20),
  ownerEmail: z.email("Enter a valid owner login email"),
  ownerPassword: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const updateFranchiseSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(2).max(120).optional(),
  city: z.string().trim().min(2).max(100).optional(),
  state: z.string().trim().min(2).max(100).optional(),
  contactPhone: z.string().trim().min(10).max(20).optional(),
  contactEmail: z.email().optional(),
  status: z.enum(FranchiseStatus.values).optional(),
  commissionPercentage: commissionSchema.optional(),
  partnerSharePercentage: partnerShareSchema.optional(),
  postalCodes: z
    .array(postalCodeSchema)
    .min(1, "Add at least one service postal code")
    .max(100)
    .optional(),
  ownerName: z.string().trim().min(2).max(120).optional(),
  ownerPhone: z.string().trim().min(10).max(20).optional(),
  ownerIsActive: z.boolean().optional(),
});

export const listFranchisesSchema = offsetPaginationInputSchema.extend({
  status: z.enum(FranchiseStatus.values).optional(),
  search: z.string().trim().optional(),
});

// The owner edits the business details only. The pincodes a franchise covers decide who it
// serves, so only an admin changes them (see updateFranchiseSchema).
export const updateMyFranchiseSchema = z.object({
  name: z.string().trim().min(2).max(120),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  contactPhone: z.string().trim().min(10).max(20),
  contactEmail: z.email(),
});

export const franchiseOwnerOutputSchema = z.object({
  memberId: z.uuid(),
  userId: z.uuid(),
  fullName: z.string(),
  email: z.email(),
  phone: z.string(),
  isActive: z.boolean(),
});

export const franchiseOutputSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  city: z.string(),
  state: z.string(),
  contactPhone: z.string(),
  contactEmail: z.string(),
  status: z.enum(FranchiseStatus.values),
  commissionPercentage: z.string(),
  partnerSharePercentage: z.string().nullable(),
  postalCodes: z.array(z.string()),
  owner: franchiseOwnerOutputSchema.nullable(),
  partnerCount: z.number().int(),
  bookingCount: z.number().int(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Which of these postal codes does an active franchise serve? Lets an app warn about an
// address before booking, using the same rule the booking itself is checked with.
export const servedPostalCodesInputSchema = z.object({
  postalCodes: z.array(z.string()).max(100),
});

export const servedPostalCodesOutputSchema = z.object({
  served: z.array(z.string()),
});

// Public sitemap card data: active franchise location + one service it offers.
export const sitemapFranchiseItemSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  city: z.string(),
  state: z.string(),
  postalCodes: z.array(z.string()),
  service: z
    .object({
      id: z.uuid(),
      name: z.string(),
    })
    .nullable(),
});

export const sitemapFranchisesOutputSchema = z.array(
  sitemapFranchiseItemSchema
);

// Admin: what would stop working if these pincodes were taken off a franchise. Asked before
// saving, so the warning shows real numbers. Partners are not counted per pincode: they join
// a franchise (the sign-up pincode only picks it), so they stay when a pincode is removed.
export const postalCodeImpactInputSchema = z.object({
  id: z.uuid(),
  postalCodes: z.array(z.string()).max(100),
});

export const postalCodeImpactOutputSchema = z.object({
  items: z.array(
    z.object({
      postalCode: z.string(),
      // People with a saved address here: they stop seeing this franchise's services.
      customers: z.number().int(),
      // Bookings here that are not finished yet (pending up to in progress).
      activeBookings: z.number().int(),
    })
  ),
});

export type CreateFranchiseInput = z.input<typeof createFranchiseSchema>;
export type CreateFranchiseParsed = z.output<typeof createFranchiseSchema>;
export type UpdateFranchiseInput = z.input<typeof updateFranchiseSchema>;
export type UpdateFranchiseParsed = z.output<typeof updateFranchiseSchema>;
export type ListFranchisesInput = z.input<typeof listFranchisesSchema>;
export type ListFranchisesParsed = z.output<typeof listFranchisesSchema>;
export type UpdateMyFranchiseInput = z.input<typeof updateMyFranchiseSchema>;
export type UpdateMyFranchiseParsed = z.output<typeof updateMyFranchiseSchema>;
export type PostalCodeImpactInput = z.output<typeof postalCodeImpactInputSchema>;
export type PostalCodeImpactOutput = z.output<
  typeof postalCodeImpactOutputSchema
>;
export type FranchiseOwnerOutput =z.output<typeof franchiseOwnerOutputSchema>;
export type FranchiseOutput = z.output<typeof franchiseOutputSchema>;
export type SitemapFranchiseItem = z.output<typeof sitemapFranchiseItemSchema>;
