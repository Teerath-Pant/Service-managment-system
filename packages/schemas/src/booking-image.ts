import { BookingImageType } from "@repo/shared/enums";
import { z } from "zod";

export const uploadBookingImageSchema = z.object({
  bookingId: z.uuid(),
  type: z.enum(BookingImageType.values),
  image: z.string(),
});

export const bookingImageOutputSchema = z.object({
  id: z.uuid(),
  bookingId: z.uuid(),
  uploadedBy: z.uuid().nullable(),
  imageUrl: z.url(),
  type: z.enum(BookingImageType.values),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/** The partner takes back a photo they uploaded by mistake. */
export const deleteBookingImageSchema = z.object({ imageId: z.uuid() });

export type UploadBookingImageInput = z.input<typeof uploadBookingImageSchema>;
export type BookingImageOutput = z.output<typeof bookingImageOutputSchema>;
