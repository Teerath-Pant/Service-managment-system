import {
  BookingAssignmentStatus,
  BookingStatus,
  EarningsStatus,
  PaymentStatus,
} from "@repo/shared/enums";
import { z } from "zod";

import { addressSchemas } from "./address";
import { bookingImageOutputSchema } from "./booking-image";
import { startOtpCodeSchema } from "./booking-start-otp";

export const createBookingSchema = z.object({
  addressId: z.uuid(),
  scheduledAt: z.date(),
  notes: z.string().optional(),
  couponCode: z.string().optional(),
  items: z
    .array(
      z.object({
        packageId: z.uuid(),
        quantity: z.number().int().min(1),
        addonIds: z.array(z.uuid()).optional(),
      })
    )
    .min(1),
});

export const bookByCartSchema = z.object({
  cartId: z.uuid(),
  addressId: z.uuid(),
  scheduledAt: z.date(),
  notes: z.string().optional(),
  couponCode: z.string().optional(),
});

export const updateBookingStatusSchema = z.object({
  bookingId: z.uuid(),
  status: z.enum([
    BookingStatus.partner_arrived,
    BookingStatus.in_progress,
    BookingStatus.completed,
  ]),
  // The partner's position. Needed to mark "arrived": the server checks that it
  // is at the customer's address.
  location: z
    .object({
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
      // How far off the reading may be, in meters, as the device reports it.
      accuracyMeters: z.number().nonnegative().optional(),
    })
    .optional(),
  // The code the customer tells the partner. Needed to start the job once the server has the
  // start code feature on (START_OTP_ENABLED); ignored otherwise.
  otp: startOtpCodeSchema.optional(),
});

export const bookingOutputSchema = z.object({
  id: z.uuid(),
  bookingNumber: z.string(),
  customerId: z.uuid(),
  addressId: z.uuid(),
  scheduledAt: z.date(),
  status: z.enum(BookingStatus.values),
  subtotal: z.string(),
  discountAmount: z.string(),
  taxAmount: z.string(),
  totalAmount: z.string(),
  couponId: z.uuid().nullable(),
  notes: z.string().nullable(),
  cancelReason: z.string().nullable(),
  hasReview: z.boolean().default(false),
  serviceSubCategoryId: z.uuid().nullable(),
  serviceName: z.string().nullable().optional(),
  /** Booked package names and the first package's photo; only the customer's booking list sends them. */
  packageNames: z.array(z.string()).optional(),
  coverImage: z.string().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const bookingItemSummarySchema = z.object({
  id: z.uuid(),
  packageId: z.uuid(),
  packageName: z.string(),
  quantity: z.number().int(),
  unitPrice: z.string(),
  totalPrice: z.string(),
});

const partnerReportFields = {
  partnerReport: z.string().nullable(),
  partnerReportSentAt: z.date().nullable(),
};

export const submitJobReportSchema = z.object({
  bookingId: z.uuid(),
  description: z
    .string()
    .trim()
    .min(10, "Describe the problem in at least 10 characters")
    .max(1000),
});

export const adminBookingOutputSchema = bookingOutputSchema.extend({
  ...partnerReportFields,
  // Only filled by getById.
  images: z.array(bookingImageOutputSchema).optional(),
  // The partner currently on the booking (assigned or accepted), if any.
  assignedPartnerName: z.string().nullable().optional(),
  // Only filled by getById; opens the partner's profile from the booking.
  assignedPartnerId: z.uuid().nullable().optional(),
  // Set once the job is completed: the franchise's net and our royalty on it.
  franchiseAmount: z.string().nullable().optional(),
  royaltyAmount: z.string().nullable().optional(),
  customerName: z.string(),
  customerEmail: z.email(),
  customerPhone: z.string().nullable().optional(),
  addressLine: z.string().optional(),
  items: z.array(bookingItemSummarySchema),
  payment: z
    .object({
      status: z.enum(PaymentStatus.values),
      amount: z.string(),
      gateway: z.string(),
      gatewayTransactionId: z.string().nullable(),
      paidAt: z.date().nullable(),
    })
    .nullable()
    .optional(),
  refund: z
    .object({
      status: z.string(),
      amount: z.string(),
      source: z.enum(["gateway", "wallet", "cancellation"]),
      reason: z.string().nullable(),
      processedAt: z.date().nullable(),
    })
    .nullable()
    .optional(),
  earningSplit: z
    .object({
      grossAmount: z.string(),
      partnerShare: z.string(),
      franchiseShare: z.string(),
      royalty: z.string(),
      status: z.enum(EarningsStatus.values),
      availableAt: z.date(),
    })
    .nullable()
    .optional(),
});

export const partnerBookingOutputSchema = bookingOutputSchema.extend({
  ...partnerReportFields,
  customer: z.object({
    id: z.uuid(),
    name: z.string(),
    email: z.email(),
    phone: z.string().nullable(),
  }),
  address: addressSchemas.outputSchema.extend({
    fullName: z.string().nullable(),
    phone: z.string().nullable(),
    addressLine1: z.string().nullable(),
    addressLine2: z.string().nullable(),
    landmark: z.string().nullable(),
    latitude: z.string().nullable(),
    longitude: z.string().nullable(),
  }),
  distanceKm: z.number().nullable(),
  withinServiceRadius: z.boolean().nullable(),
  items: z.array(bookingItemSummarySchema),
  images: z.array(bookingImageOutputSchema),
  assignment: z.object({
    id: z.uuid(),
    status: z.enum(BookingAssignmentStatus.values),
    assignedAt: z.date(),
    acceptedAt: z.date().nullable(),
    rejectedAt: z.date().nullable(),
  }),
});

export type CreateBookingInput = z.input<typeof createBookingSchema>;
export type CreateBookingParsed = z.output<typeof createBookingSchema>;

export type BookByCartInput = z.input<typeof bookByCartSchema>;
export type BookByCartParsed = z.output<typeof bookByCartSchema>;

export type UpdateBookingStatusInput = z.input<
  typeof updateBookingStatusSchema
>;
export type UpdateBookingStatusParsed = z.output<
  typeof updateBookingStatusSchema
>;

export type SubmitJobReportParsed = z.output<typeof submitJobReportSchema>;

export type BookingItemSummary = z.output<typeof bookingItemSummarySchema>;
export type BookingOutput = z.output<typeof bookingOutputSchema>;
export type AdminBookingOutput = z.output<typeof adminBookingOutputSchema>;
export type PartnerBookingOutput = z.output<typeof partnerBookingOutputSchema>;

export const customerBookingDetailOutputSchema = bookingOutputSchema.extend({
  // The photos the customer added with the request.
  images: z.array(bookingImageOutputSchema),
  address: addressSchemas.outputSchema,
  items: z.array(bookingItemSummarySchema),
  partner: z
    .object({
      id: z.uuid(),
      name: z.string(),
      averageRating: z.string(),
      totalReviews: z.number().int(),
    })
    .nullable(),
});

export type CustomerBookingDetailOutput = z.output<
  typeof customerBookingDetailOutputSchema
>;
