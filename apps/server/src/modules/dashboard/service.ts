import { db } from "@repo/db";
import {
  addresses,
  auditLogs,
  bookings,
  bookingStatusHistory,
  customerProfiles,
  franchiseAreas,
  partnerProfiles,
  supportTickets,
  users,
} from "@repo/db/schema";
import type {
  AdminDashboardStats,
  StaffPersonalOverview,
} from "@repo/schemas/dashboard";
import {
  BookingStatus,
  PartnerApprovalStatus,
  Role,
  TicketStatus,
} from "@repo/shared/enums";
import {
  and,
  count,
  countDistinct,
  eq,
  gte,
  inArray,
  lt,
  or,
  sql,
  sum,
} from "drizzle-orm";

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

  getStaffOverview: async (
    userId: string,
    franchiseId?: string
  ): Promise<StaffPersonalOverview> => {
    const istToday = new Date(Date.now() + 5.5 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);
    const todayStart = new Date(`${istToday}T00:00:00.000+05:30`);
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);

    const bookingBase =
      franchiseId === undefined ? undefined : eq(bookings.franchiseId, franchiseId);

    const pendingWhere =
      bookingBase === undefined
        ? eq(bookings.status, BookingStatus.pending)
        : and(bookingBase, eq(bookings.status, BookingStatus.pending));

    const todayUnassignedWhere = and(
      pendingWhere,
      or(
        and(
          gte(bookings.scheduledAt, todayStart),
          lt(bookings.scheduledAt, todayEnd)
        ),
        and(gte(bookings.createdAt, todayStart), lt(bookings.createdAt, todayEnd))
      )
    );

    const openTicketsWhere = and(
      franchiseId === undefined
        ? undefined
        : eq(supportTickets.franchiseId, franchiseId),
      inArray(supportTickets.status, [
        TicketStatus.open,
        TicketStatus.in_progress,
      ])
    );

    const pendingPartnersWhere = and(
      franchiseId === undefined
        ? undefined
        : eq(partnerProfiles.franchiseId, franchiseId),
      eq(partnerProfiles.approvalStatus, PartnerApprovalStatus.pending)
    );

    const [
      todayUnassignedRow,
      totalPendingRow,
      openTicketsRow,
      pendingPartnersRow,
      assignedTodayRow,
      closedTicketsTodayRow,
    ] = await Promise.all([
      db
        .select({ value: count() })
        .from(bookings)
        .where(todayUnassignedWhere)
        .then((r) => r[0]),
      db
        .select({ value: count() })
        .from(bookings)
        .where(pendingWhere)
        .then((r) => r[0]),
      db
        .select({ value: count() })
        .from(supportTickets)
        .where(openTicketsWhere)
        .then((r) => r[0]),
      db
        .select({ value: count() })
        .from(partnerProfiles)
        .where(pendingPartnersWhere)
        .then((r) => r[0]),
      db
        .select({ value: countDistinct(bookingStatusHistory.bookingId) })
        .from(bookingStatusHistory)
        .innerJoin(bookings, eq(bookings.id, bookingStatusHistory.bookingId))
        .where(
          and(
            bookingBase,
            eq(bookingStatusHistory.changedBy, userId),
            eq(bookingStatusHistory.newStatus, BookingStatus.assigned),
            gte(bookingStatusHistory.createdAt, todayStart),
            lt(bookingStatusHistory.createdAt, todayEnd)
          )
        )
        .then((r) => r[0]),
      db
        .select({ value: count() })
        .from(auditLogs)
        .where(
          and(
            eq(auditLogs.userId, userId),
            eq(auditLogs.entityType, "support"),
            gte(auditLogs.createdAt, todayStart),
            lt(auditLogs.createdAt, todayEnd),
            or(
              eq(auditLogs.action, "close"),
              and(
                eq(auditLogs.action, "update"),
                sql`${auditLogs.metadata}->>'status' IN ('closed', 'resolved')`
              )
            )
          )
        )
        .then((r) => r[0]),
    ]);

    return {
      todayUnassignedBookings: todayUnassignedRow?.value ?? 0,
      totalPendingBookings: totalPendingRow?.value ?? 0,
      openTickets: openTicketsRow?.value ?? 0,
      pendingPartnerVerifications: pendingPartnersRow?.value ?? 0,
      myAssignedToday: assignedTodayRow?.value ?? 0,
      myTicketsClosedToday: closedTicketsTodayRow?.value ?? 0,
    };
  },
};
