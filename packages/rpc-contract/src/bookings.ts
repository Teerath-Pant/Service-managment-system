import { oc } from "@orpc/contract";
import {
  assignPartnerSchema,
  assignedPartnerLocationOutputSchema,
  availablePartnerOutputSchema,
  listAvailablePartnersSchema,
  listNearbyPartnersSchema,
  nearbyPartnerOutputSchema,
  bookingAssignmentOutputSchema,
  partnerAssignmentItemOutputSchema,
  respondToAssignmentSchema,
} from "@repo/schemas/booking-assignment";
import {
  bookingCancellationOutputSchema,
  cancelBookingSchema,
} from "@repo/schemas/booking-cancellation";
import {
  bookingImageOutputSchema,
  uploadBookingImageSchema,
} from "@repo/schemas/booking-image";
import {
  bookingRescheduleOutputSchema,
  rescheduleBookingSchema,
} from "@repo/schemas/booking-reschedule";
import { bookingStatusHistoryOutputSchema } from "@repo/schemas/booking-status-history";
import {
  adminBookingOutputSchema,
  bookingOutputSchema,
  bookByCartSchema,
  createBookingSchema,
  customerBookingDetailOutputSchema,
  partnerBookingOutputSchema,
  updateBookingStatusSchema,
} from "@repo/schemas/bookings";
import { idInputSchema } from "@repo/schemas/global";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";
import { BookingAssignmentStatus, BookingStatus } from "@repo/shared/enums";
import { z } from "zod";

export const bookingsContract = {
  // Public: nearby partners before any booking exists.
  listNearbyPartners: oc
    .input(listNearbyPartnersSchema)
    .output(z.array(nearbyPartnerOutputSchema)),

  // Customer
  create: oc.input(createBookingSchema).output(bookingOutputSchema),
  getMyBookings: oc
    .input(
      offsetPaginationInputSchema.extend({
        status: z.enum(BookingStatus.values).optional(),
      })
    )
    .output(offsetPaginationOutputSchema(bookingOutputSchema)),
  getMyBookingById: oc
    .input(idInputSchema)
    .output(customerBookingDetailOutputSchema),
  listAvailablePartners: oc
    .input(listAvailablePartnersSchema)
    .output(z.array(availablePartnerOutputSchema)),
  // Exact partner base point, only once the partner accepted.
  getAssignedPartnerLocation: oc
    .input(idInputSchema)
    .output(assignedPartnerLocationOutputSchema),
  choosePartner: oc
    .input(assignPartnerSchema)
    .output(bookingAssignmentOutputSchema),
  cancel: oc.input(cancelBookingSchema).output(bookingCancellationOutputSchema),
  reschedule: oc
    .input(rescheduleBookingSchema)
    .output(bookingRescheduleOutputSchema),
  bookByCart: oc.input(bookByCartSchema).output(bookingOutputSchema),

  // Partner
  getMyAssignments: oc
    .input(
      offsetPaginationInputSchema.extend({
        status: z.enum(BookingAssignmentStatus.values).optional(),
      })
    )
    .output(offsetPaginationOutputSchema(partnerAssignmentItemOutputSchema)),
  getPartnerBookingById: oc
    .input(idInputSchema)
    .output(partnerBookingOutputSchema),
  respondToAssignment: oc
    .input(respondToAssignmentSchema)
    .output(bookingAssignmentOutputSchema),
  updateStatus: oc.input(updateBookingStatusSchema).output(bookingOutputSchema),
  updateImage: oc
    .input(uploadBookingImageSchema)
    .output(bookingImageOutputSchema),

  // Admin
  listAll: oc
    .input(
      offsetPaginationInputSchema.extend({
        status: z.enum(BookingStatus.values),
        customerId: z.uuid().optional(),
        partnerId: z.uuid().optional(),
      })
    )
    .output(offsetPaginationOutputSchema(adminBookingOutputSchema)),
  getById: oc.input(idInputSchema).output(adminBookingOutputSchema),
  assign: oc.input(assignPartnerSchema).output(bookingAssignmentOutputSchema),
  adminCancel: oc
    .input(cancelBookingSchema)
    .output(bookingCancellationOutputSchema),
  getStatusHistory: oc
    .input(idInputSchema)
    .output(z.array(bookingStatusHistoryOutputSchema)),
};
