import { Role, StaffPermission } from "@repo/shared/enums";

import { o } from "@/rpc";
import {
  operatorProcedure,
  partnerProcedure,
  protectedProcedure,
  resolveOperatorFranchiseId,
} from "@/rpc/procedures";

import { NotificationEvents } from "@/modules/notifications/events";

import { RequestService } from "./requests";
import { BookingService } from "./service";
import { StartOtpService } from "./start-otp";

const manageBookings = operatorProcedure(StaffPermission.manage_bookings);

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

  getStartOtpStatus: partnerProcedure.bookings.getStartOtpStatus.handler(
    async ({ input, context }) =>
      await StartOtpService.statusFor(context.user.id, input.id)
  ),

  resendStartOtp: partnerProcedure.bookings.resendStartOtp.handler(
    async ({ input, context }) =>
      await StartOtpService.resend(context.user.id, input.bookingId)
  ),

  submitReport: partnerProcedure.bookings.submitReport.handler(
    async ({ input, context }) =>
      await BookingService.submitReport(input, context.user.id)
  ),

  updateImage: partnerProcedure.bookings.updateImage.handler(
    async ({ input, context }) =>
      await BookingService.uploadImage(input, context.user.id, Role.partner)
  ),

  deleteImage: partnerProcedure.bookings.deleteImage.handler(
    async ({ input, context }) =>
      await BookingService.deleteImage(input.imageId, context.user.id)
  ),

  // Admin / Franchise / Staff
  listAll: manageBookings.bookings.listAll.handler(
    async ({ input, context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        [StaffPermission.manage_bookings]
      );
      return await BookingService.listAll(input, franchiseId);
    }
  ),

  listPartnersForRequest:
    manageBookings.bookings.listPartnersForRequest.handler(
      async ({ input, context }) => {
        const franchiseId = await resolveOperatorFranchiseId(
          context.user.id,
          context.user.role,
          [StaffPermission.manage_bookings]
        );
        return await RequestService.listPartners(input.id, franchiseId);
      }
    ),

  getById: manageBookings.bookings.getById.handler(
    async ({ input, context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        [StaffPermission.manage_bookings]
      );
      return await BookingService.getById(input.id, franchiseId);
    }
  ),

  assign: manageBookings.bookings.assign.handler(
    async ({ input, context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        [StaffPermission.manage_bookings]
      );
      const result = await BookingService.assign(
        input,
        context.user.id,
        false,
        franchiseId
      );
      void NotificationEvents.partnerAssigned(input.bookingId);
      return result;
    }
  ),

  unassign: manageBookings.bookings.unassign.handler(
    async ({ input, context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        [StaffPermission.manage_bookings]
      );
      return await BookingService.unassign(
        input.id,
        context.user.id,
        franchiseId
      );
    }
  ),

  adminCancel: manageBookings.bookings.adminCancel.handler(
    async ({ input, context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        [StaffPermission.manage_bookings]
      );
      const result = await BookingService.adminCancel(
        input,
        context.user.id,
        franchiseId
      );
      void NotificationEvents.cancelled(input.bookingId, "admin");
      return result;
    }
  ),

  getStatusHistory: manageBookings.bookings.getStatusHistory.handler(
    async ({ input, context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        [StaffPermission.manage_bookings]
      );
      return await BookingService.getStatusHistory(input.id, franchiseId);
    }
  ),
});
