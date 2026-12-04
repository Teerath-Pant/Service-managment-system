import { Role } from "@repo/shared/enums";

import { o } from "@/rpc";
import {
  adminProcedure,
  partnerProcedure,
  protectedProcedure,
} from "@/rpc/procedures";

import { BookingService } from "./service";

export const bookingsRouter = o.bookings.router({
  // Customer
  create: protectedProcedure.bookings.create.handler(
    async ({ input, context }) =>
      await BookingService.create(input, context.user.id)
  ),

  getMyBookings: protectedProcedure.bookings.getMyBookings.handler(
    async ({ input, context }) =>
      await BookingService.getMyBookings(input, context.user.id)
  ),

  getMyBookingById: protectedProcedure.bookings.getMyBookingById.handler(
    async ({ input, context }) =>
      await BookingService.getMyBookingById(input.id, context.user.id)
  ),

  cancel: protectedProcedure.bookings.cancel.handler(
    async ({ input, context }) =>
      await BookingService.cancel(input, context.user.id)
  ),

  reschedule: protectedProcedure.bookings.reschedule.handler(
    async ({ input, context }) =>
      await BookingService.reschedule(input, context.user.id)
  ),

  bookByCart: protectedProcedure.bookings.bookByCart.handler(
    async ({ input, context }) =>
      await BookingService.bookByCart(input, context.user.id)
  ),

  // Partner
  getMyAssignments: partnerProcedure.bookings.getMyAssignments.handler(
    async ({ input, context }) =>
      await BookingService.getMyAssignments(input, context.user.id)
  ),

  getPartnerBookingById:
    partnerProcedure.bookings.getPartnerBookingById.handler(
      async ({ input, context }) =>
        await BookingService.getPartnerBookingById(input.id, context.user.id)
    ),

  respondToAssignment: partnerProcedure.bookings.respondToAssignment.handler(
    async ({ input, context }) =>
      await BookingService.respondToAssignment(input, context.user.id)
  ),

  updateStatus: partnerProcedure.bookings.updateStatus.handler(
    async ({ input, context }) =>
      await BookingService.updateStatus(input, context.user.id)
  ),

  updateImage: partnerProcedure.bookings.updateImage.handler(
    async ({ input, context }) =>
      await BookingService.uploadImage(input, context.user.id, Role.partner)
  ),

  // Admin
  listAll: adminProcedure.bookings.listAll.handler(
    async ({ input }) => await BookingService.listAll(input)
  ),

  getById: adminProcedure.bookings.getById.handler(
    async ({ input }) => await BookingService.getById(input.id)
  ),

  assign: adminProcedure.bookings.assign.handler(
    async ({ input, context }) =>
      await BookingService.assign(input, context.user.id)
  ),

  adminCancel: adminProcedure.bookings.adminCancel.handler(
    async ({ input, context }) =>
      await BookingService.adminCancel(input, context.user.id)
  ),

  getStatusHistory: adminProcedure.bookings.getStatusHistory.handler(
    async ({ input }) => await BookingService.getStatusHistory(input.id)
  ),
});
