import { Role } from "@repo/shared/enums";

import { o } from "@/rpc";
import {
  adminProcedure,
  partnerProcedure,
  protectedProcedure,
} from "@/rpc/procedures";

import { NotificationEvents } from "@/modules/notifications/events";

import { RequestService } from "./requests";
import { BookingService } from "./service";

export const bookingsRouter = o.bookings.router({
  // Customer
  createRequest: protectedProcedure.bookings.createRequest.handler(
    async ({ input, context }) => {
      const booking = await RequestService.create(input, context.user.id);
      void NotificationEvents.requestCreated(booking.id);
      return booking;
    }
  ),

  create: protectedProcedure.bookings.create.handler(
    async ({ input, context }) => {
      const booking = await BookingService.create(input, context.user.id);
      void NotificationEvents.bookingCreated(booking.id);
      return booking;
    }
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
    async ({ input, context }) => {
      const result = await BookingService.cancel(input, context.user.id);
      void NotificationEvents.cancelled(input.bookingId, "customer");
      return result;
    }
  ),

  reschedule: protectedProcedure.bookings.reschedule.handler(
    async ({ input, context }) => {
      const result = await BookingService.reschedule(input, context.user.id);
      void NotificationEvents.rescheduled(input.bookingId);
      return result;
    }
  ),

  listAvailablePartners: protectedProcedure.bookings.listAvailablePartners.handler(
    async ({ input, context }) =>
      await BookingService.listAvailablePartners(
        input.bookingId,
        context.user.id
      )
  ),

  getAssignedPartnerLocation:
    protectedProcedure.bookings.getAssignedPartnerLocation.handler(
      async ({ input, context }) =>
        await BookingService.getAssignedPartnerLocation(
          input.id,
          context.user.id
        )
    ),

  choosePartner: protectedProcedure.bookings.choosePartner.handler(
    async ({ input, context }) => {
      const result = await BookingService.assign(input, context.user.id, true);
      void NotificationEvents.partnerAssigned(input.bookingId);
      return result;
    }
  ),

  bookByCart: protectedProcedure.bookings.bookByCart.handler(
    async ({ input, context }) => {
      const booking = await BookingService.bookByCart(input, context.user.id);
      void NotificationEvents.bookingCreated(booking.id);
      return booking;
    }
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
    async ({ input, context }) => {
      const result = await BookingService.respondToAssignment(
        input,
        context.user.id
      );
      void NotificationEvents.assignmentResponded(
        input.assignmentId,
        input.accept
      );
      return result;
    }
  ),

  updateStatus: partnerProcedure.bookings.updateStatus.handler(
    async ({ input, context }) => {
      const result = await BookingService.updateStatus(input, context.user.id);
      void NotificationEvents.statusChanged(input.bookingId, input.status);
      return result;
    }
  ),

  submitReport: partnerProcedure.bookings.submitReport.handler(
    async ({ input, context }) =>
      await BookingService.submitReport(input, context.user.id)
  ),

  updateImage: partnerProcedure.bookings.updateImage.handler(
    async ({ input, context }) =>
      await BookingService.uploadImage(input, context.user.id, Role.partner)
  ),

  // Admin
  listAll: adminProcedure.bookings.listAll.handler(
    async ({ input }) => await BookingService.listAll(input)
  ),

  listPartnersForRequest:
    adminProcedure.bookings.listPartnersForRequest.handler(
      async ({ input }) => await RequestService.listPartners(input.id)
    ),

  getById: adminProcedure.bookings.getById.handler(
    async ({ input }) => await BookingService.getById(input.id)
  ),

  assign: adminProcedure.bookings.assign.handler(
    async ({ input, context }) => {
      const result = await BookingService.assign(input, context.user.id);
      void NotificationEvents.partnerAssigned(input.bookingId);
      return result;
    }
  ),

  unassign: adminProcedure.bookings.unassign.handler(
    async ({ input, context }) =>
      await BookingService.unassign(input.id, context.user.id)
  ),

  adminCancel: adminProcedure.bookings.adminCancel.handler(
    async ({ input, context }) => {
      const result = await BookingService.adminCancel(input, context.user.id);
      void NotificationEvents.cancelled(input.bookingId, "admin");
      return result;
    }
  ),

  getStatusHistory: adminProcedure.bookings.getStatusHistory.handler(
    async ({ input }) => await BookingService.getStatusHistory(input.id)
  ),
});
