import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import {
  bookingItems,
  bookings,
  partnerAvailability,
  partnerDocuments,
  partnerEarnings,
  partnerPayouts,
  partnerProfiles,
  partnerServices,
  serviceCategories,
  servicePackages,
  serviceSubCategories,
  users,
} from "@repo/db/schema";
import { Decimal } from "@repo/decimal";
import type {
  FranchisePartnerDetailsOutput,
  FranchisePartnerOutput,
} from "@repo/schemas/franchise-partners";
import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import type {
  PartnerApprovalStatus,
  PartnerStatus,
} from "@repo/shared/enums";
import { EarningsStatus, PayoutStatus } from "@repo/shared/enums";
import type { SQL } from "drizzle-orm";
import { and, count, desc, eq, ilike, inArray, ne, or, sql } from "drizzle-orm";

import { assertKycVerified, deriveKycStatus } from "../partner-profiles/service";

const money = (value: unknown) => new Decimal((value as string | null) ?? 0).toFixed(2);

async function rowsToPartners(
  rows: {
    id: string;
    userId: string;
    fullName: string;
    email: string;
    phone: string;
    alternatePhone: string | null;
    bio: string | null;
    experienceYears: number;
    status: PartnerStatus;
    approvalStatus: PartnerApprovalStatus;
    onlineStatus: boolean;
    averageRating: string;
    totalReviews: number;
    completedJobs: number;
    createdAt: Date;
  }[]
): Promise<FranchisePartnerOutput[]> {
  const ids = rows.map((r) => r.id);
  if (ids.length === 0) {
    return [];
  }
  const [docs, earned, pending] = await Promise.all([
    db
      .select({
        partnerId: partnerDocuments.partnerId,
        verified: partnerDocuments.verified,
        rejectionReason: partnerDocuments.rejectionReason,
      })
      .from(partnerDocuments)
      .where(inArray(partnerDocuments.partnerId, ids)),
    db
      .select({
        partnerId: partnerEarnings.partnerId,
        value: sql<string>`coalesce(sum(${partnerEarnings.netAmount}), 0)`,
      })
      .from(partnerEarnings)
      .where(
        and(
          inArray(partnerEarnings.partnerId, ids),
          ne(partnerEarnings.status, EarningsStatus.reversed)
        )
      )
      .groupBy(partnerEarnings.partnerId),
    db
      .select({
        partnerId: partnerPayouts.partnerId,
        value: sql<string>`coalesce(sum(${partnerPayouts.amount}), 0)`,
      })
      .from(partnerPayouts)
      .where(
        and(
          inArray(partnerPayouts.partnerId, ids),
          inArray(partnerPayouts.status, [PayoutStatus.pending, PayoutStatus.processing])
        )
      )
      .groupBy(partnerPayouts.partnerId),
  ]);
  return rows.map((r) => ({
    id: r.id,
    fullName: r.fullName,
    email: r.email,
    phone: r.phone,
    alternatePhone: r.alternatePhone,
    bio: r.bio,
    experienceYears: r.experienceYears,
    status: r.status,
    approvalStatus: r.approvalStatus,
    kycStatus: deriveKycStatus(docs.filter((d) => d.partnerId === r.id)),
    onlineStatus: r.onlineStatus,
    averageRating: r.averageRating,
    totalReviews: r.totalReviews,
    completedJobs: r.completedJobs,
    totalEarned: money(earned.find((e) => e.partnerId === r.id)?.value),
    pendingPayout: money(pending.find((p) => p.partnerId === r.id)?.value),
    createdAt: r.createdAt,
  }));
}

const columns = {
  id: partnerProfiles.id,
  userId: partnerProfiles.userId,
  fullName: partnerProfiles.fullName,
  email: users.email,
  phone: partnerProfiles.phone,
  alternatePhone: partnerProfiles.alternatePhone,
  bio: partnerProfiles.bio,
  experienceYears: partnerProfiles.experienceYears,
  status: partnerProfiles.status,
  approvalStatus: partnerProfiles.approvalStatus,
  onlineStatus: partnerProfiles.onlineStatus,
  averageRating: partnerProfiles.averageRating,
  totalReviews: partnerProfiles.totalReviews,
  completedJobs: partnerProfiles.completedJobs,
  createdAt: partnerProfiles.createdAt,
};

/** A partner of this franchise, or NOT_FOUND (also for another franchise's partner). */
async function ownPartner(franchiseId: string, partnerId: string) {
  const [row] = await db
    .select(columns)
    .from(partnerProfiles)
    .innerJoin(users, eq(users.id, partnerProfiles.userId))
    .where(and(eq(partnerProfiles.id, partnerId), eq(partnerProfiles.franchiseId, franchiseId)));
  if (!row) {
    throw new ORPCError("NOT_FOUND", { message: "Partner not found" });
  }
  return row;
}

export const FranchisePartnerService = {
  list: async (
    franchiseId: string,
    input: {
      page: number;
      pageSize: number;
      search?: string;
      status?: PartnerStatus;
      approvalStatus?: PartnerApprovalStatus;
      online?: boolean;
    }
  ): Promise<OffsetPaginationResult<FranchisePartnerOutput>> => {
    const filters: (SQL | undefined)[] = [eq(partnerProfiles.franchiseId, franchiseId)];
    if (input.status !== undefined) {
      filters.push(eq(partnerProfiles.status, input.status));
    }
    if (input.approvalStatus !== undefined) {
      filters.push(eq(partnerProfiles.approvalStatus, input.approvalStatus));
    }
    if (input.online !== undefined) {
      filters.push(eq(partnerProfiles.onlineStatus, input.online));
    }
    if (input.search !== undefined && input.search !== "") {
      const term = `%${input.search}%`;
      filters.push(
        or(
          ilike(partnerProfiles.fullName, term),
          ilike(partnerProfiles.phone, term),
          ilike(users.email, term)
        )
      );
    }
    const where = and(...filters);
    const [rows, [totalRow]] = await Promise.all([
      db
        .select(columns)
        .from(partnerProfiles)
        .innerJoin(users, eq(users.id, partnerProfiles.userId))
        .where(where)
        .orderBy(desc(partnerProfiles.createdAt))
        .limit(input.pageSize)
        .offset((input.page - 1) * input.pageSize),
      db
        .select({ value: count() })
        .from(partnerProfiles)
        .innerJoin(users, eq(users.id, partnerProfiles.userId))
        .where(where),
    ]);
    const total = totalRow?.value ?? 0;
    return {
      items: await rowsToPartners(rows),
      total,
      page: input.page,
      pageSize: input.pageSize,
      totalPages: Math.ceil(total / input.pageSize),
    };
  },

  details: async (franchiseId: string, partnerId: string): Promise<FranchisePartnerDetailsOutput> => {
    const row = await ownPartner(franchiseId, partnerId);
    const [partner] = await rowsToPartners([row]);
    if (!partner) {
      throw new ORPCError("NOT_FOUND", { message: "Partner not found" });
    }
    const [documents, availability, services, earnings] = await Promise.all([
      db.select().from(partnerDocuments).where(eq(partnerDocuments.partnerId, partnerId)),
      db.select().from(partnerAvailability).where(eq(partnerAvailability.partnerId, partnerId)),
      db
        .select({
          id: partnerServices.id,
          serviceId: partnerServices.packageId,
          serviceName: servicePackages.name,
          categoryName: serviceCategories.name,
          isActive: partnerServices.isActive,
          assignedAt: partnerServices.createdAt,
        })
        .from(partnerServices)
        .innerJoin(servicePackages, eq(servicePackages.id, partnerServices.packageId))
        .innerJoin(serviceSubCategories, eq(serviceSubCategories.id, servicePackages.subcategoryId))
        .innerJoin(serviceCategories, eq(serviceCategories.id, serviceSubCategories.categoryId))
        .where(eq(partnerServices.partnerId, partnerId)),
      db
        .select({
          id: partnerEarnings.id,
          bookingId: partnerEarnings.bookingId,
          bookingNumber: bookings.bookingNumber,
          gross: partnerEarnings.grossAmount,
          royalty: partnerEarnings.platformFee,
          franchiseFee: partnerEarnings.franchiseFee,
          net: partnerEarnings.netAmount,
          status: partnerEarnings.status,
          availableAt: partnerEarnings.availableAt,
          createdAt: partnerEarnings.createdAt,
        })
        .from(partnerEarnings)
        .innerJoin(bookings, eq(bookings.id, partnerEarnings.bookingId))
        .where(eq(partnerEarnings.partnerId, partnerId))
        .orderBy(desc(partnerEarnings.createdAt))
        .limit(20),
    ]);
    const names =
      earnings.length === 0
        ? []
        : await db
            .select({ bookingId: bookingItems.bookingId, name: servicePackages.name })
            .from(bookingItems)
            .innerJoin(servicePackages, eq(servicePackages.id, bookingItems.packageId))
            .where(inArray(bookingItems.bookingId, earnings.map((e) => e.bookingId)));
    const now = Date.now();
    return {
      partner,
      documents: documents.map((d) => ({
        id: d.id,
        partnerId: d.partnerId,
        documentType: d.documentType,
        documentNumber: d.documentNumber,
        frontImage: d.frontImage,
        backImage: d.backImage,
        verified: d.verified,
        rejectionReason: d.rejectionReason,
        updatedAt: d.updatedAt,
      })),
      availability: availability.map((a) => ({
        dayOfWeek: a.dayOfWeek,
        startTime: a.startTime,
        endTime: a.endTime,
        isAvailable: a.isAvailable,
      })),
      assignedServices: services.map((s) => ({ ...s, partnerId })),
      earnings: earnings.map((e) => ({
        id: e.id,
        bookingNumber: e.bookingNumber,
        serviceName: names.find((n) => n.bookingId === e.bookingId)?.name ?? "Service request",
        grossAmount: e.gross,
        commissionAmount: new Decimal(e.royalty).plus(e.franchiseFee).toFixed(2),
        netEarning: e.net,
        status: e.status,
        held: e.availableAt.getTime() > now,
        createdAt: e.createdAt,
      })),
    };
  },

  update: async (
    franchiseId: string,
    input: {
      id: string;
      fullName?: string;
      phone?: string;
      alternatePhone?: string | null;
      bio?: string | null;
      experienceYears?: number;
    }
  ): Promise<FranchisePartnerOutput> => {
    await ownPartner(franchiseId, input.id);
    const { id, ...rest } = input;
    await db.update(partnerProfiles).set(rest).where(eq(partnerProfiles.id, id));
    const [partner] = await rowsToPartners([await ownPartner(franchiseId, id)]);
    if (!partner) {
      throw new ORPCError("NOT_FOUND", { message: "Partner not found" });
    }
    return partner;
  },

  setOnline: async (franchiseId: string, partnerId: string, online: boolean) => {
    await ownPartner(franchiseId, partnerId);
    if (online) {
      await assertKycVerified(partnerId);
    }
    await db
      .update(partnerProfiles)
      .set({ onlineStatus: online })
      .where(eq(partnerProfiles.id, partnerId));
    return { ok: true as const };
  },

  assignService: async (franchiseId: string, partnerId: string, packageId: string) => {
    await ownPartner(franchiseId, partnerId);
    const [pkg] = await db
      .select({ id: servicePackages.id, franchiseId: servicePackages.franchiseId })
      .from(servicePackages)
      .where(and(eq(servicePackages.id, packageId), eq(servicePackages.isActive, true)));
    // Global services or the franchise's own; not another franchise's.
    if (!pkg || (pkg.franchiseId !== null && pkg.franchiseId !== franchiseId)) {
      throw new ORPCError("NOT_FOUND", { message: "Service not found" });
    }
    await db
      .insert(partnerServices)
      .values({ partnerId, packageId })
      .onConflictDoUpdate({
        target: [partnerServices.partnerId, partnerServices.packageId],
        set: { isActive: true },
      });
    return { ok: true as const };
  },
};
