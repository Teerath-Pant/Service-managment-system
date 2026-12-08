import { BookingAssignmentStatus, BookingStatus } from "@repo/shared/enums";
import { z } from "zod";

import { addressSchemas } from "./address";
import { bookingImageOutputSchema } from "./booking-image";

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

export const adminBookingOutputSchema = bookingOutputSchema.extend({
  customerName: z.string(),
  customerEmail: z.email(),
  customerPhone: z.string().nullable().optional(),
  addressLine: z.string().optional(),
  items: z.array(bookingItemSummarySchema),
});

export const partnerBookingOutputSchema = bookingOutputSchema.extend({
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

export type BookingItemSummary = z.output<typeof bookingItemSummarySchema>;
export type BookingOutput = z.output<typeof bookingOutputSchema>;
export type AdminBookingOutput = z.output<typeof adminBookingOutputSchema>;
export type PartnerBookingOutput = z.output<typeof partnerBookingOutputSchema>;

export const customerBookingDetailOutputSchema = bookingOutputSchema.extend({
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
