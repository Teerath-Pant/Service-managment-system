import { db } from "@repo/db";
import {
  bookings,
  customerProfiles,
  partnerProfiles,
  users,
} from "@repo/db/schema";
import type { AdminDashboardStats } from "@repo/schemas/dashboard";
import { BookingStatus, PartnerApprovalStatus, Role } from "@repo/shared/enums";
import { count, eq, inArray, sum } from "drizzle-orm";

// Booking statuses that mean work is currently in flight
const ACTIVE_STATUSES = [
  BookingStatus.assigned,
  BookingStatus.accepted,
  BookingStatus.partner_arrived,
  BookingStatus.in_progress,
] as const;

export const DashboardService = {
  getAdminStats: async (): Promise<AdminDashboardStats> => {
    const [
      customerRow,
      partnerRow,
      totalRow,
      pendingRow,
      activeRow,
      completedRow,
      revenueRow,
    ] = await Promise.all([
      // Total customers (role = customer only)
      db
        .select({ value: count() })
        .from(customerProfiles)
        .innerJoin(users, eq(customerProfiles.userId, users.id))
        .where(eq(users.role, Role.customer))
        .then((r) => r[0]),

      // Total approved partners
      db
        .select({ value: count() })
        .from(partnerProfiles)
        .where(
          eq(partnerProfiles.approvalStatus, PartnerApprovalStatus.approved)
        )
        .then((r) => r[0]),

      // Total bookings (all statuses)
      db
        .select({ value: count() })
        .from(bookings)
        .then((r) => r[0]),

      // Pending bookings
      db
        .select({ value: count() })
        .from(bookings)
        .where(eq(bookings.status, BookingStatus.pending))
        .then((r) => r[0]),

      // Active bookings (assigned → in_progress)
      db
        .select({ value: count() })
        .from(bookings)
        .where(inArray(bookings.status, ACTIVE_STATUSES))
        .then((r) => r[0]),

      // Completed bookings
      db
        .select({ value: count() })
        .from(bookings)
        .where(eq(bookings.status, BookingStatus.completed))
        .then((r) => r[0]),

      // Total revenue from completed bookings
      db
        .select({ value: sum(bookings.totalAmount) })
        .from(bookings)
        .where(eq(bookings.status, BookingStatus.completed))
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
