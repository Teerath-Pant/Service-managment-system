import { db } from "@repo/db";
import {
  addresses,
  bookings,
  customerProfiles,
  franchiseAreas,
  partnerProfiles,
  users,
} from "@repo/db/schema";
import type { AdminDashboardStats } from "@repo/schemas/dashboard";
import { BookingStatus, PartnerApprovalStatus, Role } from "@repo/shared/enums";
import { and, count, eq, inArray, or, sum } from "drizzle-orm";

// Booking statuses that mean work is currently in flight
const ACTIVE_STATUSES = [
  BookingStatus.assigned,
  BookingStatus.accepted,
  BookingStatus.partner_arrived,
  BookingStatus.in_progress,
] as const;

export const DashboardService = {
  getAdminStats: async (franchiseId?: string): Promise<AdminDashboardStats> => {
    const customerFilter =
      franchiseId === undefined
        ? eq(users.role, Role.customer)
        : and(
            eq(users.role, Role.customer),
            or(
              inArray(
                customerProfiles.userId,
                db
                  .select({ id: bookings.customerId })
                  .from(bookings)
                  .where(eq(bookings.franchiseId, franchiseId))
              ),
              inArray(
                customerProfiles.defaultAddressId,
                db
                  .select({ id: addresses.id })
                  .from(addresses)
                  .innerJoin(
                    franchiseAreas,
                    eq(franchiseAreas.postalCode, addresses.postalCode)
                  )
                  .where(eq(franchiseAreas.franchiseId, franchiseId))
              )
            )
          );

    const partnerFilter =
      franchiseId === undefined
        ? eq(partnerProfiles.approvalStatus, PartnerApprovalStatus.approved)
        : and(
            eq(partnerProfiles.approvalStatus, PartnerApprovalStatus.approved),
            eq(partnerProfiles.franchiseId, franchiseId)
          );

    const bookingBase =
      franchiseId === undefined ? undefined : eq(bookings.franchiseId, franchiseId);

    const pendingFilter =
      bookingBase === undefined
        ? eq(bookings.status, BookingStatus.pending)
        : and(bookingBase, eq(bookings.status, BookingStatus.pending));

    const activeFilter =
      bookingBase === undefined
        ? inArray(bookings.status, ACTIVE_STATUSES)
        : and(bookingBase, inArray(bookings.status, ACTIVE_STATUSES));

    const completedFilter =
      bookingBase === undefined
        ? eq(bookings.status, BookingStatus.completed)
        : and(bookingBase, eq(bookings.status, BookingStatus.completed));

    const [
      customerRow,
      partnerRow,
      totalRow,
      pendingRow,
      activeRow,
      completedRow,
      revenueRow,
    ] = await Promise.all([
      db
        .select({ value: count() })
        .from(customerProfiles)
        .innerJoin(users, eq(customerProfiles.userId, users.id))
        .where(customerFilter)
        .then((r) => r[0]),

      db
        .select({ value: count() })
        .from(partnerProfiles)
        .where(partnerFilter)
        .then((r) => r[0]),

      db
        .select({ value: count() })
        .from(bookings)
        .where(bookingBase)
        .then((r) => r[0]),

      db
        .select({ value: count() })
        .from(bookings)
        .where(pendingFilter)
        .then((r) => r[0]),

      db
        .select({ value: count() })
        .from(bookings)
        .where(activeFilter)
        .then((r) => r[0]),

      db
        .select({ value: count() })
        .from(bookings)
        .where(completedFilter)
        .then((r) => r[0]),

      db
        .select({ value: sum(bookings.totalAmount) })
        .from(bookings)
        .where(completedFilter)
        .then((r) => r[0]),
    ]);

    return {
      totalCustomers: customerRow?.value ?? 0,
      totalApprovedPartners: partnerRow?.value ?? 0,
      totalBookings: totalRow?.value ?? 0,
      pendingBookings: pendingRow?.value ?? 0,
      activeBookings: activeRow?.value ?? 0,
      completedBookings: completedRow?.value ?? 0,
      totalRevenue: revenueRow?.value ?? "0.00",
    };
  },
};
