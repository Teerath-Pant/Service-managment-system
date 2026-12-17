import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { partnerProfiles, reviewImages, reviews } from "@repo/db/schema";
import { Decimal } from "@repo/decimal";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import type {
  CreateReviewInput,
  PartnerReviewOutput,
  ReviewOutput,
} from "@repo/schemas/review";
import { BookingAssignmentStatus, BookingStatus } from "@repo/shared/enums";
import { and, count, desc, eq } from "drizzle-orm";

import { imageUploader } from "@/utils/image-uploader";
import { paginate } from "@/utils/pagination";

export const ReviewService = {
  create: async (
    input: CreateReviewInput,
    userId: string
  ): Promise<ReviewOutput> =>
    await imageUploader.publicWithRollback(
      input.images ?? [],
      "booking-images",
      async (uploadedImages) =>
        await db.transaction(async (tx) => {
          const booking = await tx.query.bookings.findFirst({
            where: { id: input.bookingId, customerId: userId },
          });

          if (!booking) {
            throw new DatabaseError(
              "Booking not found or does not belong to you",
              "NOT_FOUND",
              "bookings"
            );
          }

          if (booking.status !== BookingStatus.completed) {
            throw new ORPCError("BAD_REQUEST", {
              message: "You can only review a completed booking",
            });
          }

          // The partner who did the job: after a partner change the booking
          // also has the old, removed assignment, which must not get the rating.
          const assignment = await tx.query.bookingAssignments.findFirst({
            where: {
              bookingId: booking.id,
              status: BookingAssignmentStatus.accepted,
            },
            orderBy: { assignedAt: "desc" },
            with: { partner: true },
          });

          if (!assignment?.partner) {
            throw new DatabaseError(
              "No partner found for this booking",
              "NOT_FOUND",
              "bookingAssignments"
            );
          }

          const { partner } = assignment;

          const existing = await tx.query.reviews.findFirst({
            where: { bookingId: booking.id },
          });

          if (existing) {
            throw new ORPCError("BAD_REQUEST", {
              message: "You have already reviewed this booking",
            });
          }

          const [review] = await tx
            .insert(reviews)
            .values({
              bookingId: booking.id,
              customerId: userId,
              partnerId: partner.id,
              rating: input.rating,
              review: input.review ?? null,
            })
            .returning();

          if (!review) {
            throw new DatabaseError(
              "Failed to create review",
              "INSERT_FAILED",
              "reviews"
            );
          }

          if (uploadedImages.length > 0) {
            await tx.insert(reviewImages).values(
              uploadedImages.map(({ url }) => ({
                reviewId: review.id,
                imageUrl: url,
              }))
            );
          }

          const oldCount = new Decimal(partner.totalReviews);
          const oldAvg = new Decimal(partner.averageRating ?? "0");
          const newCount = oldCount.plus(1);
          const newAvg = oldAvg
            .times(oldCount)
            .plus(input.rating)
            .dividedBy(newCount);

          await tx
            .update(partnerProfiles)
            .set({
              totalReviews: newCount.toNumber(),
              averageRating: newAvg.toFixed(2),
            })
            .where(eq(partnerProfiles.id, partner.id));

          return review;
        })
    ),

  getMyReviews: async (
    input: OffsetPaginationParsed & { bookingId?: string },
    userId: string
  ): Promise<OffsetPaginationResult<ReviewOutput>> => {
    const { page, pageSize, bookingId } = input;
    const where = and(
      eq(reviews.customerId, userId),
      bookingId === undefined ? undefined : eq(reviews.bookingId, bookingId)
    );

    return await paginate({
      query: db
        .select()
        .from(reviews)
        .where(where)
        .orderBy(desc(reviews.createdAt)),
      countQuery: db.select({ value: count() }).from(reviews).where(where),
      page,
      pageSize,
    });
  },

  listForPartner: async (
    input: OffsetPaginationParsed & { partnerId: string }
  ): Promise<OffsetPaginationResult<PartnerReviewOutput>> => {
    const { page, pageSize, partnerId } = input;

    const partner = await db.query.partnerProfiles.findFirst({
      where: { id: partnerId },
    });

    if (!partner) {
      throw new DatabaseError(
        "Partner not found",
        "NOT_FOUND",
        "partnerProfiles"
      );
    }

    const where = eq(reviews.partnerId, partnerId);

    return await paginate({
      query: db
        .select({
          id: reviews.id,
          partnerId: reviews.partnerId,
          rating: reviews.rating,
          review: reviews.review,
          createdAt: reviews.createdAt,
        })
        .from(reviews)
        .where(where)
        .orderBy(desc(reviews.createdAt)),
      countQuery: db.select({ value: count() }).from(reviews).where(where),
      page,
      pageSize,
    });
  },
};
