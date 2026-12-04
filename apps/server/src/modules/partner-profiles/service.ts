import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  partnerProfiles,
  partnerDocuments,
  partnerBankAccounts,
  partnerAvailability,
  partnerLocations,
  bookingItems,
  partnerServices,
  users,
} from "@repo/db/schema";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import type {
  PartnerAvailabilityUpsertParsed,
  PartnerAvailabilityBulkUpsertParsed,
  PartnerAvailabilityOutput,
} from "@repo/schemas/partner-availability";
import type {
  CreatePartnerBankAccountParsed,
  PartnerBankAccountOutput,
} from "@repo/schemas/partner-bank-account";
import type {
  CreatePartnerDocumentParsed,
  PartnerDocumentOutput,
} from "@repo/schemas/partner-document";
import type {
  PartnerLocationUpsertParsed,
  PartnerLocationOutput,
} from "@repo/schemas/partner-location";
import type {
  CreatePartnerProfileParsed,
  UpdatePartnerProfileParsed,
  PartnerProfileOutput,
  PartnerProfileListOutput,
} from "@repo/schemas/partner-profile";
import type { PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";
import { and, count, desc, eq, inArray, sql } from "drizzle-orm";

import { storage } from "@/lib/storage";
import { imageUploader } from "@/utils/image-uploader";
import { paginate } from "@/utils/pagination";

async function resolvePartnerId(userId: string): Promise<string> {
  const profile = await db.query.partnerProfiles.findFirst({
    where: { userId },
    columns: { id: true },
  });

  if (!profile) {
    throw new DatabaseError(
      "Partner profile not found",
      "NOT_FOUND",
      "partnerProfile"
    );
  }

  return profile.id;
}

export const PartnerProfileService = {
  // Profile
  create: async (
    input: CreatePartnerProfileParsed,
    userId: string
  ): Promise<PartnerProfileOutput> =>
    await db.transaction(async (tx) => {
      const existing = await tx.query.partnerProfiles.findFirst({
        where: { userId },
        columns: { id: true },
      });

      if (existing) {
        throw new ORPCError("CONFLICT", {
          message: "Partner profile already exists for this account",
        });
      }

      await tx
        .update(users)
        .set({ role: "partner" })
        .where(eq(users.id, userId));

      const [profile] = await tx
        .insert(partnerProfiles)
        .values({ ...input, userId })
        .returning();

      if (!profile) {
        throw new DatabaseError(
          "Failed to create partner profile",
          "INSERT_FAILED",
          "partnerProfile"
        );
      }

      return profile;
    }),

  getMy: async (userId: string): Promise<PartnerProfileOutput> => {
    const profile = await db.query.partnerProfiles.findFirst({
      where: { userId },
    });

    if (!profile) {
      throw new DatabaseError(
        "Partner profile not found",
        "NOT_FOUND",
        "partnerProfile"
      );
    }

    return profile;
  },

  updateProfile: async (
    input: UpdatePartnerProfileParsed,
    userId: string
  ): Promise<PartnerProfileOutput> => {
    const { id, ...rest } = input;

    const [updated] = await db
      .update(partnerProfiles)
      .set(rest)
      .where(
        and(eq(partnerProfiles.id, id), eq(partnerProfiles.userId, userId))
      )
      .returning();

    if (!updated) {
      throw new DatabaseError(
        "Failed to update partner profile",
        "NOT_FOUND",
        "partnerProfile"
      );
    }

    return updated;
  },

  toggleOnlineStatus: async (
    online: boolean,
    userId: string
  ): Promise<PartnerProfileOutput> => {
    const profile = await db.query.partnerProfiles.findFirst({
      where: { userId },
      columns: { id: true },
    });

    if (!profile) {
      throw new DatabaseError(
        "Partner profile not found",
        "NOT_FOUND",
        "partnerProfile"
      );
    }

    const [updated] = await db
      .update(partnerProfiles)
      .set({ onlineStatus: online })
      .where(eq(partnerProfiles.id, profile.id))
      .returning();

    if (!updated) {
      throw new DatabaseError(
        "Failed to update online status",
        "NOT_FOUND",
        "partnerProfile"
      );
    }

    return updated;
  },

  // Documents
  addDocument: async (
    input: CreatePartnerDocumentParsed,
    userId: string
  ): Promise<PartnerDocumentOutput> => {
    const partnerId = await resolvePartnerId(userId);

    const [front, back] = await Promise.all([
      imageUploader.private(input.frontImage, "partner-documents"),

      input.backImage === null
        ? Promise.resolve(null)
        : imageUploader.private(input.backImage, "partner-documents"),
    ]);

    input.frontImage = front.key;
    input.backImage = back?.key ?? null;

    try {
      const [doc] = await db
        .insert(partnerDocuments)
        .values({
          partnerId,
          documentType: input.documentType,
          documentNumber: input.documentNumber,
          frontImage: input.frontImage,
          backImage: input.backImage ?? null,
        })
        .returning();

      if (!doc) {
        throw new DatabaseError(
          "Failed to add document",
          "INSERT_FAILED",
          "partnerDocument"
        );
      }

      return doc;
    } catch (error) {
      if (front.key) {
        await storage.delete(front.key, "private");
      }
      if (typeof back?.key === "string") {
        await storage.delete(back.key, "private");
      }
      throw error;
    }
  },

  listDocuments: async (userId: string): Promise<PartnerDocumentOutput[]> => {
    const partnerId = await resolvePartnerId(userId);

    const docs = await db.query.partnerDocuments.findMany({
      where: { partnerId },
    });

    return docs;
  },

  //  Bank Accounts
  addBankAccount: async (
    input: CreatePartnerBankAccountParsed,
    userId: string
  ): Promise<PartnerBankAccountOutput> => {
    const partnerId = await resolvePartnerId(userId);

    if (input.isPrimary) {
      return await db.transaction(async (tx) => {
        await tx
          .update(partnerBankAccounts)
          .set({ isPrimary: false })
          .where(
            and(
              eq(partnerBankAccounts.partnerId, partnerId),
              eq(partnerBankAccounts.isPrimary, true)
            )
          );

        const [account] = await tx
          .insert(partnerBankAccounts)
          .values({ ...input, partnerId })
          .returning();

        if (!account) {
          throw new DatabaseError(
            "Failed to add bank account",
            "INSERT_FAILED",
            "partnerBankAccount"
          );
        }

        return account;
      });
    }

    const [account] = await db
      .insert(partnerBankAccounts)
      .values({ ...input, partnerId })
      .returning();

    if (!account) {
      throw new DatabaseError(
        "Failed to add bank account",
        "INSERT_FAILED",
        "partnerBankAccount"
      );
    }

    return account;
  },

  removeBankAccount: async (
    id: string,
    userId: string
  ): Promise<PartnerBankAccountOutput> => {
    const partnerId = await resolvePartnerId(userId);

    const [deleted] = await db
      .delete(partnerBankAccounts)
      .where(
        and(
          eq(partnerBankAccounts.id, id),
          eq(partnerBankAccounts.partnerId, partnerId)
        )
      )
      .returning();

    if (!deleted) {
      throw new DatabaseError(
        "Bank account not found",
        "NOT_FOUND",
        "partnerBankAccount"
      );
    }

    return deleted;
  },

  listBankAccounts: async (
    userId: string
  ): Promise<PartnerBankAccountOutput[]> => {
    const partnerId = await resolvePartnerId(userId);
    return await db.query.partnerBankAccounts.findMany({
      where: { partnerId },
    });
  },

  setPrimaryBankAccount: async (
    id: string,
    userId: string
  ): Promise<PartnerBankAccountOutput> => {
    const partnerId = await resolvePartnerId(userId);

    return await db.transaction(async (tx) => {
      await tx
        .update(partnerBankAccounts)
        .set({ isPrimary: false })
        .where(eq(partnerBankAccounts.partnerId, partnerId));

      const [updated] = await tx
        .update(partnerBankAccounts)
        .set({ isPrimary: true })
        .where(
          and(
            eq(partnerBankAccounts.id, id),
            eq(partnerBankAccounts.partnerId, partnerId)
          )
        )
        .returning();

      if (!updated) {
        throw new DatabaseError(
          "Bank account not found",
          "NOT_FOUND",
          "partnerBankAccount"
        );
      }

      return updated;
    });
  },

  // Availability
  upsertAvailability: async (
    input: PartnerAvailabilityUpsertParsed,
    userId: string
  ): Promise<PartnerAvailabilityOutput> => {
    const partnerId = await resolvePartnerId(userId);

    const [slot] = await db
      .insert(partnerAvailability)
      .values({ ...input, partnerId })
      .onConflictDoUpdate({
        target: [partnerAvailability.partnerId, partnerAvailability.dayOfWeek],
        set: {
          startTime: input.startTime,
          endTime: input.endTime,
          isAvailable: input.isAvailable,
          updatedAt: new Date(),
        },
      })
      .returning();

    if (!slot) {
      throw new DatabaseError(
        "Failed to upsert availability",
        "INSERT_FAILED",
        "partnerAvailability"
      );
    }

    return slot;
  },

  bulkUpsertAvailability: async (
    input: PartnerAvailabilityBulkUpsertParsed,
    userId: string
  ): Promise<PartnerAvailabilityOutput[]> => {
    const partnerId = await resolvePartnerId(userId);

    const rows = input.slots.map((slot) => ({ ...slot, partnerId }));

    const results = await db
      .insert(partnerAvailability)
      .values(rows)
      .onConflictDoUpdate({
        target: [partnerAvailability.partnerId, partnerAvailability.dayOfWeek],
        set: {
          startTime: sql`excluded.start_time`,
          endTime: sql`excluded.end_time`,
          isAvailable: sql`excluded.is_available`,
          updatedAt: new Date(),
        },
      })
      .returning();

    return results;
  },

  listAvailability: async (
    userId: string
  ): Promise<PartnerAvailabilityOutput[]> => {
    const partnerId = await resolvePartnerId(userId);
    return await db.query.partnerAvailability.findMany({
      where: { partnerId },
    });
  },

  // Location
  updateLocation: async (
    input: PartnerLocationUpsertParsed,
    userId: string
  ): Promise<PartnerLocationOutput> => {
    const partnerId = await resolvePartnerId(userId);

    const [location] = await db
      .insert(partnerLocations)
      .values({
        partnerId,
        latitude: input.latitude,
        longitude: input.longitude,
        lastSeenAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [partnerLocations.partnerId],
        set: {
          latitude: input.latitude,
          longitude: input.longitude,
          lastSeenAt: new Date(),
        },
      })
      .returning();

    if (!location) {
      throw new DatabaseError(
        "Failed to update location",
        "INSERT_FAILED",
        "partnerLocation"
      );
    }

    return location;
  },

  // Admin
  listAll: async (
    input: OffsetPaginationParsed & {
      approvalStatus?: PartnerApprovalStatus;
      status?: PartnerStatus;
      bookingId?: string;
    }
  ): Promise<OffsetPaginationResult<PartnerProfileListOutput>> => {
    const { page, pageSize, approvalStatus, status, bookingId } = input;

    const filters = [];
    if (approvalStatus !== undefined) {
      filters.push(eq(partnerProfiles.approvalStatus, approvalStatus));
    }
    if (status !== undefined) {
      filters.push(eq(partnerProfiles.status, status));
    }

    if (bookingId !== undefined) {
      const items = await db
        .select({ packageId: bookingItems.packageId })
        .from(bookingItems)
        .where(eq(bookingItems.bookingId, bookingId));

      const requiredPackageIds = items.map((i) => i.packageId);
      const requiredCount = requiredPackageIds.length;

      if (requiredCount > 0) {
        const eligibleRows = await db
          .select({ partnerId: partnerServices.partnerId })
          .from(partnerServices)
          .where(
            and(
              inArray(partnerServices.packageId, requiredPackageIds),
              eq(partnerServices.isActive, true)
            )
          )
          .groupBy(partnerServices.partnerId)
          .having(
            sql`COUNT(DISTINCT ${partnerServices.packageId}) = ${requiredCount}`
          );

        const eligibleIds = eligibleRows.map((r) => r.partnerId);

        if (eligibleIds.length === 0) {
          return { items: [], total: 0, page, pageSize, totalPages: 0 };
        }

        filters.push(inArray(partnerProfiles.id, eligibleIds));
      }
    }

    const where = filters.length > 0 ? and(...filters) : undefined;

    return await paginate({
      query: db
        .select({
          id: partnerProfiles.id,
          createdAt: partnerProfiles.createdAt,
          updatedAt: partnerProfiles.updatedAt,
          userId: partnerProfiles.userId,
          fullName: partnerProfiles.fullName,
          phone: partnerProfiles.phone,
          alternatePhone: partnerProfiles.alternatePhone,
          bio: partnerProfiles.bio,
          experienceYears: partnerProfiles.experienceYears,
          status: partnerProfiles.status,
          approvalStatus: partnerProfiles.approvalStatus,
          averageRating: partnerProfiles.averageRating,
          totalReviews: partnerProfiles.totalReviews,
          completedJobs: partnerProfiles.completedJobs,
          commissionPercentage: partnerProfiles.commissionPercentage,
          onlineStatus: partnerProfiles.onlineStatus,
          name: users.name,
          email: users.email,
        })
        .from(partnerProfiles)
        .innerJoin(users, eq(partnerProfiles.userId, users.id))
        .where(where)
        .orderBy(desc(partnerProfiles.createdAt)),
      countQuery: db
        .select({ value: count() })
        .from(partnerProfiles)
        .where(where),
      page,
      pageSize,
    });
  },

  get: async (id: string): Promise<PartnerProfileOutput> => {
    const profile = await db.query.partnerProfiles.findFirst({
      where: { id },
    });
    if (!profile) {
      throw new DatabaseError(
        "Partner profile not found",
        "NOT_FOUND",
        "partnerProfile"
      );
    }
    return profile;
  },

  listDocumentsByPartnerId: async (
    partnerId: string
  ): Promise<PartnerDocumentOutput[]> =>
    await db.query.partnerDocuments.findMany({
      where: { partnerId },
    }),

  updateApprovalStatus: async (
    partnerId: string,
    approvalStatus: PartnerApprovalStatus
  ): Promise<PartnerProfileOutput> => {
    const [updated] = await db
      .update(partnerProfiles)
      .set({ approvalStatus, updatedAt: new Date() })
      .where(eq(partnerProfiles.id, partnerId))
      .returning();

    if (!updated) {
      throw new DatabaseError(
        "Partner profile not found",
        "NOT_FOUND",
        "partnerProfile"
      );
    }
    return updated;
  },

  updateStatus: async (
    partnerId: string,
    status: PartnerStatus
  ): Promise<PartnerProfileOutput> => {
    const [updated] = await db
      .update(partnerProfiles)
      .set({ status, updatedAt: new Date() })
      .where(eq(partnerProfiles.id, partnerId))
      .returning();

    if (!updated) {
      throw new DatabaseError(
        "Partner profile not found",
        "NOT_FOUND",
        "partnerProfile"
      );
    }
    return updated;
  },

  verifyDocument: async (
    documentId: string,
    verified: boolean,
    adminUserId: string
  ): Promise<PartnerDocumentOutput> => {
    const [updated] = await db
      .update(partnerDocuments)
      .set({
        verified,
        verifiedBy: verified ? adminUserId : null,
        verifiedAt: verified ? new Date() : null,
        updatedAt: new Date(),
      })
      .where(eq(partnerDocuments.id, documentId))
      .returning();

    if (!updated) {
      throw new DatabaseError(
        "Partner document not found",
        "NOT_FOUND",
        "partnerDocument"
      );
    }
    return updated;
  },
};
