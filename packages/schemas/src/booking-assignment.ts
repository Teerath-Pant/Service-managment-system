import { BookingAssignmentStatus, BookingStatus } from "@repo/shared/enums";
import { z } from "zod";

export const assignPartnerSchema = z.object({
  bookingId: z.uuid(),
  partnerId: z.uuid(),
});

export const listAvailablePartnersSchema = z.object({ bookingId: z.uuid() });

export const availablePartnerOutputSchema = z.object({
  partnerId: z.uuid(),
  fullName: z.string(),
  bio: z.string().nullable(),
  experienceYears: z.number().int(),
  averageRating: z.string(),
  totalReviews: z.number().int(),
  completedJobs: z.number().int(),
  onlineStatus: z.boolean(),
  kycVerified: z.boolean(),
  serviceRadiusKm: z.number().int(),
  distanceKm: z.number(),
  // Blurred (~500 m grid), never the partner's exact point. Exact only after accept.
  approxLatitude: z.string(),
  approxLongitude: z.string(),
});

// Customer describes the problem; the admin picks the partner.
export const createServiceRequestSchema = z.object({
  subCategoryId: z.uuid(),
  addressId: z.uuid(),
  // When the customer wants the visit.
  scheduledAt: z.date(),
  problem: z
    .string()
    .trim()
    .min(5, "Please describe the problem")
    .max(1000),
  // Photos of the problem (data URLs), at most 5.
  images: z.array(z.string()).max(5).default([]),
  // Package picked from the sub-category's price list. Its price is the
  // booking amount (and the partner's earning), so a sub-category without
  // packages can't be requested.
  packageId: z.uuid(),
});

export const requestPartnerOutputSchema = z.object({
  partnerId: z.uuid(),
  fullName: z.string(),
  phone: z.string(),
  onlineStatus: z.boolean(),
  averageRating: z.string(),
  completedJobs: z.number().int(),
  offersService: z.boolean(),
  distanceKm: z.number().nullable(),
});

export const assignedPartnerLocationOutputSchema = z.object({
  partnerName: z.string(),
  kycVerified: z.boolean(),
  latitude: z.string(),
  longitude: z.string(),
  distanceKm: z.number().nullable(),
});

export const respondToAssignmentSchema = z.object({
  assignmentId: z.uuid(),
  accept: z.boolean(),
});

export const bookingAssignmentOutputSchema = z.object({
  id: z.uuid(),
  bookingId: z.uuid(),
  partnerId: z.uuid(),
  status: z.enum(BookingAssignmentStatus.values),
  assignedAt: z.date(),
  acceptedAt: z.date().nullable(),
  rejectedAt: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const partnerAssignmentItemOutputSchema =
  bookingAssignmentOutputSchema.extend({
    booking: z.object({
      bookingNumber: z.string(),
      status: z.enum(BookingStatus.values),
      scheduledAt: z.date(),
      totalAmount: z.string(),
      customerName: z.string(),
      customerPhone: z.string().nullable(),
      addressLine: z.string(),
      totalItems: z.number().int(),
      serviceName: z.string().nullable(),
      problem: z.string().nullable(),
      distanceKm: z.number().nullable(),
      withinServiceRadius: z.boolean().nullable(),
    }),
  });

export type AssignPartnerInput = z.input<typeof assignPartnerSchema>;
export type RespondToAssignmentInput = z.input<
  typeof respondToAssignmentSchema
>;
export type BookingAssignmentOutput = z.output<
  typeof bookingAssignmentOutputSchema
>;
export type PartnerAssignmentItemOutput = z.output<
  typeof partnerAssignmentItemOutputSchema
>;
export type AvailablePartnerOutput = z.output<typeof availablePartnerOutputSchema>;
export type CreateServiceRequestInput = z.output<
  typeof createServiceRequestSchema
>;
export type RequestPartnerOutput = z.output<typeof requestPartnerOutputSchema>;
export type AssignedPartnerLocationOutput = z.output<
  typeof assignedPartnerLocationOutputSchema
>;
