import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import {
  addresses,
  bookingAssignments,
  bookingItems,
  bookings,
  franchiseAreas,
  partnerProfiles,
  servicePackages,
  users,
} from "@repo/db/schema";
import { Decimal } from "@repo/decimal";
import type {
  franchiseCustomerDetailsOutputSchema,
  franchiseCustomerOutputSchema,
} from "@repo/schemas/franchise-customers";
import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import { BookingStatus, Role } from "@repo/shared/enums";
import type { SQL } from "drizzle-orm";
import { and, count, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import type { z } from "zod";

type Customer = z.infer<typeof franchiseCustomerOutputSchema>;
type Details = z.infer<typeof franchiseCustomerDetailsOutputSchema>;

// A franchise's customers: people who booked with it, or whose address is in its areas.
const ofFranchise = (franchiseId: string): SQL =>
  or(
    inArray(
      users.id,
      db.select({ id: bookings.customerId }).from(bookings).where(eq(bookings.franchiseId, franchiseId))
    ),
    inArray(
      users.id,
      db
        .select({ id: addresses.userId })
        .from(addresses)
        .innerJoin(franchiseAreas, eq(franchiseAreas.postalCode, addresses.postalCode))
        .where(and(eq(franchiseAreas.franchiseId, franchiseId), eq(addresses.isDefault, true)))
    )
  ) as SQL;

async function toCustomers(franchiseId: string, rows: { id: string; name: string; email: string; phone: string | null; createdAt: Date }[]): Promise<Customer[]> {
  const ids = rows.map((r) => r.id);
  if (ids.length === 0) {
    return [];
  }
  const [stats, addrs] = await Promise.all([
    db
      .select({
        customerId: bookings.customerId,
        total: count(),
        spent: sql<string>`coalesce(sum(${bookings.totalAmount}) filter (where ${bookings.status} = 'completed'), 0)`,
        last: sql<Date | null>`max(${bookings.scheduledAt})`,
      })
      .from(bookings)
      .where(and(eq(bookings.franchiseId, franchiseId), inArray(bookings.customerId, ids)))
      .groupBy(bookings.customerId),
    db
      .select({
        userId: addresses.userId,
        city: addresses.city,
        line1: addresses.addressLine1,
        isDefault: addresses.isDefault,
      })
      .from(addresses)
      .where(and(inArray(addresses.userId, ids), sql`${addresses.deletedAt} is null`))
      .orderBy(desc(addresses.isDefault), desc(addresses.createdAt)),
  ]);
  return rows.map((r) => {
    const s = stats.find((x) => x.customerId === r.id);
    const a = addrs.find((x) => x.userId === r.id);
    return {
      id: r.id,
      fullName: r.name,
      email: r.email,
      phone: r.phone,
      city: a?.city ?? null,
      addressLine: a?.line1 ?? null,
      totalBookings: s?.total ?? 0,
      totalSpent: new Decimal(s?.spent ?? 0).toFixed(2),
      lastBookingAt: s?.last ? new Date(s.last) : null,
      joinedAt: r.createdAt,
    };
  });
}

const columns = {
  id: users.id,
  name: users.name,
  email: users.email,
  phone: users.phone,
  createdAt: users.createdAt,
};

export const FranchiseCustomerService = {
  list: async (
    franchiseId: string,
    input: { page: number; pageSize: number; search?: string }
  ): Promise<OffsetPaginationResult<Customer>> => {
    const filters: (SQL | undefined)[] = [eq(users.role, Role.customer), ofFranchise(franchiseId)];
    if (input.search !== undefined && input.search !== "") {
      const term = `%${input.search}%`;
      filters.push(or(ilike(users.name, term), ilike(users.email, term), ilike(users.phone, term)));
    }
    const where = and(...filters);
    const [rows, [totalRow]] = await Promise.all([
      db
        .select(columns)
        .from(users)
        .where(where)
        .orderBy(desc(users.createdAt))
        .limit(input.pageSize)
        .offset((input.page - 1) * input.pageSize),
      db.select({ value: count() }).from(users).where(where),
    ]);
    const total = totalRow?.value ?? 0;
    return {
      items: await toCustomers(franchiseId, rows),
      total,
      page: input.page,
      pageSize: input.pageSize,
      totalPages: Math.ceil(total / input.pageSize),
    };
  },

  details: async (franchiseId: string, customerId: string): Promise<Details> => {
    const [row] = await db
      .select(columns)
      .from(users)
      .where(and(eq(users.id, customerId), eq(users.role, Role.customer), ofFranchise(franchiseId)));
    if (!row) {
      throw new ORPCError("NOT_FOUND", { message: "Customer not found" });
    }
    const [customer] = await toCustomers(franchiseId, [row]);
    if (!customer) {
      throw new ORPCError("NOT_FOUND", { message: "Customer not found" });
    }
    const history = await db
      .select({
        id: bookings.id,
        bookingNumber: bookings.bookingNumber,
        status: bookings.status,
        totalAmount: bookings.totalAmount,
        scheduledAt: bookings.scheduledAt,
      })
      .from(bookings)
      .where(and(eq(bookings.franchiseId, franchiseId), eq(bookings.customerId, customerId)))
      .orderBy(desc(bookings.scheduledAt))
      .limit(20);
    const ids = history.map((h) => h.id);
    const [items, partners] =
      ids.length === 0
        ? [[], []]
        : await Promise.all([
            db
              .select({ bookingId: bookingItems.bookingId, name: servicePackages.name })
              .from(bookingItems)
              .innerJoin(servicePackages, eq(servicePackages.id, bookingItems.packageId))
              .where(inArray(bookingItems.bookingId, ids)),
            db
              .select({ bookingId: bookingAssignments.bookingId, name: partnerProfiles.fullName })
              .from(bookingAssignments)
              .innerJoin(partnerProfiles, eq(partnerProfiles.id, bookingAssignments.partnerId))
              .where(
                and(
                  inArray(bookingAssignments.bookingId, ids),
                  inArray(bookingAssignments.status, ["assigned", "accepted"])
                )
              ),
          ]);
    return {
      customer,
      bookings: history.map((h) => ({
        ...h,
        status: h.status as BookingStatus,
        serviceName: items.find((i) => i.bookingId === h.id)?.name ?? "Service request",
        partnerName: partners.find((p) => p.bookingId === h.id)?.name ?? null,
      })),
    };
  },
};
