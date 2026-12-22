import { oc } from "@orpc/contract";
import {
  assignPartnerSchema,
  assignedPartnerLocationOutputSchema,
  availablePartnerOutputSchema,
  listAvailablePartnersSchema,
  createServiceRequestSchema,
  requestPartnerOutputSchema,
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
  deleteBookingImageSchema,
  uploadBookingImageSchema,
} from "@repo/schemas/booking-image";
import {
  bookingRescheduleOutputSchema,
  rescheduleBookingSchema,
} from "@repo/schemas/booking-reschedule";
import {
  resendStartOtpSchema,
  startOtpStatusOutputSchema,
} from "@repo/schemas/booking-start-otp";
import { bookingStatusHistoryOutputSchema } from "@repo/schemas/booking-status-history";
import {
  adminBookingOutputSchema,
  bookingOutputSchema,
  bookByCartSchema,
  createBookingSchema,
  customerBookingDetailOutputSchema,
  partnerBookingOutputSchema,
  submitJobReportSchema,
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
  // Customer
  createRequest: oc
    .input(createServiceRequestSchema)
    .output(bookingOutputSchema),
  create: oc.input(createBookingSchema).output(bookingOutputSchema),
  getMyBookings: oc
    .input(
      offsetPaginationInputSchema.extend({
        status: z.enum(BookingStatus.values).optional(),
        // Any of these statuses (e.g. every upcoming one); used with or instead of `status`.
        statuses: z.array(z.enum(BookingStatus.values)).optional(),
        // Matches the booking number, a package name or the service name (case ignored).
        search: z.string().trim().max(100).optional(),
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
        // active: offers to answer and accepted jobs not finished yet.
        // past: declined offers and accepted jobs that are done (latest visit first).
        scope: z.enum(["active", "past"]).optional(),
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
  // Job start code: whether the partner must enter one, and a new one when it expired or got locked.
  getStartOtpStatus: oc.input(idInputSchema).output(startOtpStatusOutputSchema),
  resendStartOtp: oc
    .input(resendStartOtpSchema)
    .output(startOtpStatusOutputSchema),
  // Before photos + problem description, sent to the admin before the job starts.
  submitReport: oc.input(submitJobReportSchema).output(bookingOutputSchema),
  updateImage: oc
    .input(uploadBookingImageSchema)
    .output(bookingImageOutputSchema),
  // A before photo until the report goes to admin, an after photo until the job is done.
  deleteImage: oc
    .input(deleteBookingImageSchema)
    .output(z.object({ ok: z.literal(true) })),

  // Admin
  listAll: oc
    .input(
      offsetPaginationInputSchema.extend({
        status: z.enum(BookingStatus.values).optional(),
        statuses: z.array(z.enum(BookingStatus.values)).optional(),
        customerId: z.uuid().optional(),
        partnerId: z.uuid().optional(),
        // Booking number, customer name or email, or the partner's name.
        search: z.string().trim().max(100).optional(),
        dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        date: z
          .string()
          .regex(/^\d{4}-\d{2}-\d{2}$/u)
          .optional(),
        todayUnassigned: z.boolean().optional(),
      })
    )
    .output(offsetPaginationOutputSchema(adminBookingOutputSchema)),
  getById: oc.input(idInputSchema).output(adminBookingOutputSchema),
  listPartnersForRequest: oc
    .input(idInputSchema)
    .output(z.array(requestPartnerOutputSchema)),
  assign: oc.input(assignPartnerSchema).output(bookingAssignmentOutputSchema),
  // Takes the current partner off an assigned/accepted booking so another can be assigned.
  unassign: oc.input(idInputSchema).output(z.object({ ok: z.literal(true) })),
  adminCancel: oc
    .input(cancelBookingSchema)
    .output(bookingCancellationOutputSchema),
  getStatusHistory: oc
    .input(idInputSchema)
    .output(z.array(bookingStatusHistoryOutputSchema)),
};
