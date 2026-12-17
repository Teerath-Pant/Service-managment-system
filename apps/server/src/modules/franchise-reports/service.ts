import { db } from "@repo/db";
import {
  bookingAssignments,
  bookingItems,
  bookings,
  partnerEarnings,
  partnerProfiles,
  serviceCategories,
  servicePackages,
  serviceSubCategories,
  users,
} from "@repo/db/schema";
import { Decimal } from "@repo/decimal";
import type {
  FranchiseOverviewOutput,
  ReportRangeInput,
} from "@repo/schemas/franchise-reports";
import { BookingStatus, EarningsStatus } from "@repo/shared/enums";
import type { SQL } from "drizzle-orm";
import { and, count, desc, eq, gte, inArray, lt, ne, sql, sum } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";

import { disabledPackageIdSet } from "@/lib/franchise-services";

const ACTIVE = [
  BookingStatus.assigned,
  BookingStatus.accepted,
  BookingStatus.partner_arrived,
  BookingStatus.in_progress,
] as const;

const money = (value: unknown) => new Decimal((value as string | null) ?? 0).toFixed(2);
const DAY = 86_400_000;

/** Inclusive [from, to] dates as a SQL filter on one timestamp column. */
function within(column: PgColumn, range: ReportRangeInput): SQL[] {
  const filters: SQL[] = [];
  if (range.dateFrom !== undefined) {
    filters.push(gte(column, new Date(`${range.dateFrom}T00:00:00`)));
  }
  if (range.dateTo !== undefined) {
    filters.push(lt(column, new Date(new Date(`${range.dateTo}T00:00:00`).getTime() + DAY)));
  }
  return filters;
}

/** Daily rows for a short range, monthly otherwise. */
function bucket(column: PgColumn, range: ReportRangeInput) {
  const days =
    range.dateFrom !== undefined && range.dateTo !== undefined
      ? (new Date(range.dateTo).getTime() - new Date(range.dateFrom).getTime()) / DAY
      : Infinity;
  return days <= 45
    ? sql<string>`to_char(date_trunc('day', ${column}), 'YYYY-MM-DD')`
    : sql<string>`to_char(date_trunc('month', ${column}), 'YYYY-MM')`;
}

// Money comes from the earnings rows (refunded jobs are left out); counts come from bookings.
const liveEarnings = (franchiseId: string, range: ReportRangeInput) =>
  and(
    eq(partnerEarnings.franchiseId, franchiseId),
    ne(partnerEarnings.status, EarningsStatus.reversed),
    ...within(partnerEarnings.createdAt, range)
  );

export const FranchiseReportService = {
  overview: async (franchiseId: string): Promise<FranchiseOverviewOutput> => {
    const mine = eq(bookings.franchiseId, franchiseId);
    const countWhere = async (extra?: SQL) =>
      (
        await db
          .select({ value: count() })
          .from(bookings)
          .where(extra === undefined ? mine : and(mine, extra))
      )[0]?.value ?? 0;

    const [
      totalBookings,
      activeBookings,
      completedBookings,
      partnerRow,
      moneyRow,
      packageRows,
      disabled,
      series,
      recent,
    ] = await Promise.all([
      countWhere(),
      countWhere(inArray(bookings.status, ACTIVE)),
      countWhere(eq(bookings.status, BookingStatus.completed)),
      db
        .select({ value: count() })
        .from(partnerProfiles)
        .where(eq(partnerProfiles.franchiseId, franchiseId)),
      db
        .select({
          gross: sum(partnerEarnings.grossAmount),
          royalty: sum(partnerEarnings.platformFee),
          franchise: sum(partnerEarnings.franchiseFee),
        })
        .from(partnerEarnings)
        .where(liveEarnings(franchiseId, {})),
      // Services on offer here: global + own, active, and not switched off.
      db
        .select({ id: servicePackages.id, franchiseId: servicePackages.franchiseId })
        .from(servicePackages)
        .where(eq(servicePackages.isActive, true)),
      disabledPackageIdSet(franchiseId),
      db
        .select({
          period: sql<string>`to_char(date_trunc('day', ${partnerEarnings.createdAt}), 'YYYY-MM-DD')`,
          gross: sum(partnerEarnings.grossAmount),
          royalty: sum(partnerEarnings.platformFee),
          franchise: sum(partnerEarnings.franchiseFee),
          jobs: count(),
        })
        .from(partnerEarnings)
        .where(
          and(
            eq(partnerEarnings.franchiseId, franchiseId),
            ne(partnerEarnings.status, EarningsStatus.reversed),
            gte(partnerEarnings.createdAt, new Date(Date.now() - 30 * DAY))
          )
        )
        .groupBy(sql`1`)
        .orderBy(sql`1`),
      db
        .select({
          id: bookings.id,
          bookingNumber: bookings.bookingNumber,
          customerName: users.name,
          status: bookings.status,
          totalAmount: bookings.totalAmount,
          scheduledAt: bookings.scheduledAt,
        })
        .from(bookings)
        .innerJoin(users, eq(users.id, bookings.customerId))
        .where(mine)
        .orderBy(desc(bookings.createdAt))
        .limit(8),
    ]);

    const recentIds = recent.map((r) => r.id);
    const [items, partners] =
      recentIds.length === 0
        ? [[], []]
        : await Promise.all([
            db
              .select({ bookingId: bookingItems.bookingId, name: servicePackages.name })
              .from(bookingItems)
              .innerJoin(servicePackages, eq(servicePackages.id, bookingItems.packageId))
              .where(inArray(bookingItems.bookingId, recentIds)),
            db
              .select({ bookingId: bookingAssignments.bookingId, name: partnerProfiles.fullName })
              .from(bookingAssignments)
              .innerJoin(partnerProfiles, eq(partnerProfiles.id, bookingAssignments.partnerId))
              .where(
                and(
                  inArray(bookingAssignments.bookingId, recentIds),
                  inArray(bookingAssignments.status, ["assigned", "accepted"])
                )
              ),
          ]);

    return {
      stats: {
        totalBookings,
        totalPartners: partnerRow[0]?.value ?? 0,
        totalServices: packageRows.filter(
          (p) =>
            (p.franchiseId === null || p.franchiseId === franchiseId) && !disabled.has(p.id)
        ).length,
        activeBookings,
        completedBookings,
        totalRevenue: money(moneyRow[0]?.gross),
        companyCommission: money(moneyRow[0]?.royalty),
        franchiseEarnings: money(moneyRow[0]?.franchise),
      },
      revenueSeries: series.map((s) => ({
        period: s.period,
        grossRevenue: Number(s.gross ?? 0),
        companyCommission: Number(s.royalty ?? 0),
        franchiseEarnings: Number(s.franchise ?? 0),
        bookingsCount: s.jobs,
      })),
      recentBookings: recent.map((r) => ({
        id: r.id,
        bookingNumber: r.bookingNumber,
        customerName: r.customerName,
        serviceName: items.find((i) => i.bookingId === r.id)?.name ?? "Service request",
        partnerName: partners.find((p) => p.bookingId === r.id)?.name ?? null,
        status: r.status,
        totalAmount: r.totalAmount,
        scheduledAt: r.scheduledAt,
      })),
    };
  },

  bookings: async (franchiseId: string, range: ReportRangeInput) => {
    const period = bucket(bookings.scheduledAt, range);
    const rows = await db
      .select({
        period,
        total: count(),
        completed: sql<number>`count(*) filter (where ${bookings.status} = 'completed')`,
        cancelled: sql<number>`count(*) filter (where ${bookings.status} = 'cancelled')`,
      })
      .from(bookings)
      .where(and(eq(bookings.franchiseId, franchiseId), ...within(bookings.scheduledAt, range)))
      .groupBy(sql`1`)
      .orderBy(sql`1`);
    return rows.map((r) => ({
      period: r.period,
      totalBookings: r.total,
      completed: Number(r.completed),
      cancelled: Number(r.cancelled),
      completionRate:
        r.total === 0 ? "0.0" : ((Number(r.completed) / r.total) * 100).toFixed(1),
    }));
  },

  revenue: async (franchiseId: string, range: ReportRangeInput) => {
    const period = bucket(bookings.scheduledAt, range);
    const rows = await db
      .select({
        period,
        gross: sum(bookings.subtotal),
        discounts: sum(bookings.discountAmount),
        taxes: sum(bookings.taxAmount),
        net: sum(bookings.totalAmount),
      })
      .from(bookings)
      .where(
        and(
          eq(bookings.franchiseId, franchiseId),
          eq(bookings.status, BookingStatus.completed),
          ...within(bookings.scheduledAt, range)
        )
      )
      .groupBy(sql`1`)
      .orderBy(sql`1`);
    return rows.map((r) => ({
      period: r.period,
      grossRevenue: money(r.gross),
      discounts: money(r.discounts),
      taxes: money(r.taxes),
      netRevenue: money(r.net),
    }));
  },

  commission: async (franchiseId: string, range: ReportRangeInput) => {
    const period = bucket(partnerEarnings.createdAt, range);
    const rows = await db
      .select({
        period,
        gross: sum(partnerEarnings.grossAmount),
        royalty: sum(partnerEarnings.platformFee),
        franchise: sum(partnerEarnings.franchiseFee),
        partner: sum(partnerEarnings.netAmount),
      })
      .from(partnerEarnings)
      .where(liveEarnings(franchiseId, range))
      .groupBy(sql`1`)
      .orderBy(sql`1`);
    return rows.map((r) => ({
      period: r.period,
      grossRevenue: money(r.gross),
      companyCommission: money(r.royalty),
      franchiseEarnings: money(r.franchise),
      partnerEarnings: money(r.partner),
    }));
  },

  partners: async (franchiseId: string, range: ReportRangeInput) => {
    const rows = await db
      .select({
        partnerId: partnerProfiles.id,
        partnerName: partnerProfiles.fullName,
        rating: partnerProfiles.averageRating,
        completed: sql<number>`count(${partnerEarnings.id}) filter (where ${partnerEarnings.status} <> 'reversed')`,
        cancelled: sql<number>`count(${partnerEarnings.id}) filter (where ${partnerEarnings.status} = 'reversed')`,
        revenue: sql<string>`coalesce(sum(${partnerEarnings.grossAmount}) filter (where ${partnerEarnings.status} <> 'reversed'), 0)`,
      })
      .from(partnerProfiles)
      .leftJoin(
        partnerEarnings,
        and(
          eq(partnerEarnings.partnerId, partnerProfiles.id),
          ...within(partnerEarnings.createdAt, range)
        )
      )
      .where(eq(partnerProfiles.franchiseId, franchiseId))
      .groupBy(partnerProfiles.id)
      .orderBy(desc(sql`4`));
    return rows.map((r) => ({
      partnerId: r.partnerId,
      partnerName: r.partnerName,
      completedJobs: Number(r.completed),
      cancelledJobs: Number(r.cancelled),
      averageRating: r.rating,
      revenueGenerated: money(r.revenue),
    }));
  },

  services: async (franchiseId: string, range: ReportRangeInput) => {
    const rows = await db
      .select({
        serviceId: servicePackages.id,
        serviceName: servicePackages.name,
        categoryName: serviceCategories.name,
        bookingsCount: sql<number>`count(distinct ${bookings.id})`,
        gross: sum(bookingItems.totalPrice),
      })
      .from(bookingItems)
      .innerJoin(bookings, eq(bookings.id, bookingItems.bookingId))
      .innerJoin(servicePackages, eq(servicePackages.id, bookingItems.packageId))
      .innerJoin(serviceSubCategories, eq(serviceSubCategories.id, servicePackages.subcategoryId))
      .innerJoin(serviceCategories, eq(serviceCategories.id, serviceSubCategories.categoryId))
      .where(
        and(
          eq(bookings.franchiseId, franchiseId),
          eq(bookings.status, BookingStatus.completed),
          ...within(bookings.scheduledAt, range)
        )
      )
      .groupBy(servicePackages.id, serviceCategories.id)
      .orderBy(desc(sql`5`));
    return rows.map((r) => ({
      serviceId: r.serviceId,
      serviceName: r.serviceName,
      categoryName: r.categoryName,
      bookingsCount: Number(r.bookingsCount),
      grossRevenue: money(r.gross),
    }));
  },
};
