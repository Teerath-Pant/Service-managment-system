import { o } from "@/rpc";
import { protectedProcedure } from "@/rpc/procedures";

import { ReviewService } from "./service";

export const reviewsRouter = o.reviews.router({
  create: protectedProcedure.reviews.create.handler(
    async ({ input, context }) =>
      await ReviewService.create(input, context.user.id)
  ),

  getMyReviews: protectedProcedure.reviews.getMyReviews.handler(
    async ({ input, context }) =>
      await ReviewService.getMyReviews(input, context.user.id)
  ),

  listForPartner: protectedProcedure.reviews.listForPartner.handler(
    async ({ input }) => await ReviewService.listForPartner(input)
  ),
});
