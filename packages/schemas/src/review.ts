import { z } from "zod";

export const createReviewSchema = z.object({
  bookingId: z.uuid(),
  rating: z
    .number()
    .int()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5"),
  review: z.string().optional(),
  images: z.array(z.string()).optional(),
});

export const reviewOutputSchema = z.object({
  id: z.uuid(),
  bookingId: z.uuid(),
  customerId: z.uuid(),
  partnerId: z.uuid(),
  rating: z.number().int(),
  review: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const partnerReviewOutputSchema = z.object({
  id: z.uuid(),
  partnerId: z.uuid(),
  rating: z.number().int(),
  review: z.string().nullable(),
  createdAt: z.date(),
});

export type CreateReviewInput = z.input<typeof createReviewSchema>;
export type ReviewOutput = z.output<typeof reviewOutputSchema>;
export type PartnerReviewOutput = z.output<typeof partnerReviewOutputSchema>;
