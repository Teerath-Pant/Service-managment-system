import { BookingAssignmentStatus, BookingStatus } from "@repo/shared/enums";
import z from "zod";

export const assignPartnerSchema = z.object({
  bookingId: z.uuid(),
  partnerId: z.uuid(),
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
