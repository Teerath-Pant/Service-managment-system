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

// Pre-booking search: who near this point offers something in the sub-category.
export const listNearbyPartnersSchema = z.object({
  subCategoryId: z.uuid(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const nearbyPartnerOutputSchema = availablePartnerOutputSchema
  .omit({ approxLatitude: true, approxLongitude: true, bio: true })
  .extend({
    services: z.array(
      z.object({
        packageId: z.uuid(),
        packageName: z.string(),
        price: z.string(),
      })
    ),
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
export type ListNearbyPartnersInput = z.output<typeof listNearbyPartnersSchema>;
export type NearbyPartnerOutput = z.output<typeof nearbyPartnerOutputSchema>;
export type AssignedPartnerLocationOutput = z.output<
  typeof assignedPartnerLocationOutputSchema
>;
