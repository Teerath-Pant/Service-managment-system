import { oc } from "@orpc/contract";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";
import {
  createReviewSchema,
  partnerReviewOutputSchema,
  reviewOutputSchema,
} from "@repo/schemas/review";
import { z } from "zod";

export const reviewsContract = {
  create: oc.input(createReviewSchema).output(reviewOutputSchema),
  listForPartner: oc
    .input(offsetPaginationInputSchema.extend({ partnerId: z.uuid() }))
    .output(offsetPaginationOutputSchema(partnerReviewOutputSchema)),
  getMyReviews: oc
    // bookingId: only the review of that booking.
    .input(offsetPaginationInputSchema.extend({ bookingId: z.uuid().optional() }))
    .output(offsetPaginationOutputSchema(reviewOutputSchema)),
};
