import { ORPCError } from "@orpc/server";
import { auth, signupContext } from "@repo/auth";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  franchises,
  partnerProfiles,
  platformSettings,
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
  PartnerRegisterInput,
  UpdatePartnerProfileParsed,
  PartnerProfileOutput,
  PartnerProfileListOutput,
} from "@repo/schemas/partner-profile";
import type {
  KycStatus,
  PartnerApprovalStatus,
  PartnerStatus,
} from "@repo/shared/enums";
import type { SQL } from "drizzle-orm";
import { and, count, desc, eq, inArray, sql } from "drizzle-orm";

import { DEFAULT_PARTNER_SHARE } from "@/lib/earnings";
import { resolveFranchiseForPartner } from "@/lib/franchise";
import { storage } from "@/lib/storage";
import { imageUploader } from "@/utils/image-uploader";
import { paginate } from "@/utils/pagination";

// The platform commission, 10 until an admin sets one.
async function platformCommission(client: Pick<typeof db, "select">) {
  const [row] = await client
    .select({ value: platformSettings.commissionPercentage })
    .from(platformSettings)
    .limit(1);
  return row?.value ?? "10.00";
}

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

// Verified = at least one admin-verified ID document. Otherwise pending if
// anything awaits review, rejected if every document was rejected.
export const deriveKycStatus = (
  docs: { verified: boolean; rejectionReason: string | null }[]
): KycStatus => {
  if (docs.length === 0) {
    return "not_submitted";
  }
  if (docs.some((d) => d.verified)) {
    return "verified";
  }
  return docs.some((d) => d.rejectionReason === null) ? "pending" : "rejected";
};

/** Throws unless at least one of the partner's KYC documents has been verified. */
export const assertKycVerified = async (partnerId: string) => {
  const docs = await db.query.partnerDocuments.findMany({
    where: { partnerId },
    columns: { verified: true, rejectionReason: true },
  });
  if (deriveKycStatus(docs) !== "verified") {
    throw new ORPCError("BAD_REQUEST", {
      message:
        "Your KYC must be verified before you can go online. Upload your documents and wait for them to be verified.",
    });
  }
};

export const PartnerProfileService = {
  // Profile
  // New partner account in one step. The account is created as a partner from
  // the start (no customer profile), so one login is never both identities.
  register: async (input: PartnerRegisterInput): Promise<{ ok: true }> => {
    const {
      email,
      password,
      franchiseId: requestedFranchiseId,
      postalCode,
      ...profile
    } = input;

    const franchiseId = await resolveFranchiseForPartner(db, {
      franchiseId: requestedFranchiseId,
      postalCode,
    });

    const taken = await db.query.partnerProfiles.findFirst({
      where: { phone: profile.phone },
      columns: { id: true },
    });
    if (taken) {
      throw new ORPCError("CONFLICT", {
        message: "This phone number is already registered",
      });
    }

    // Throws (e.g. email already used) before anything is written by us.
    const { user } = await signupContext.run(
      { kind: "partner" },
      async () =>
        await auth.api.signUpEmail({
          body: { name: profile.fullName, email, password },
        })
    );

    try {
      await db.transaction(async (tx) => {
        await tx
          .update(users)
          .set({ role: "partner" })
          .where(eq(users.id, user.id));
        // A new partner starts on the platform commission.
        await tx.insert(partnerProfiles).values({
          ...profile,
          userId: user.id,
          franchiseId,
          // Changing it later needs an admin's approval (see area-requests.ts).
          postalCode,
          // Joining a franchise needs nobody's accept/reject: the partner is in at once.
          // What is checked afterwards is KYC (needed to go online).
          approvalStatus: "approved",
          commissionPercentage: await platformCommission(tx),
        });
      });
    } catch (error) {
      // Don't leave a half-made account behind.
      await db.delete(users).where(eq(users.id, user.id));
      throw error;
    }

    return { ok: true };
  },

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

    // Going online needs verified KYC; going offline is always allowed.
    if (online) {
      await assertKycVerified(profile.id);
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

  getKycStatus: async (userId: string): Promise<{ status: KycStatus }> => {
    const partnerId = await resolvePartnerId(userId);
    const docs = await db.query.partnerDocuments.findMany({
      where: { partnerId },
    });
    return { status: deriveKycStatus(docs) };
  },

  deleteDocument: async (
    documentId: string,
    userId: string
  ): Promise<{ ok: true }> => {
    const partnerId = await resolvePartnerId(userId);

    const [doc] = await db
      .delete(partnerDocuments)
      .where(
        and(
          eq(partnerDocuments.id, documentId),
          eq(partnerDocuments.partnerId, partnerId),
          eq(partnerDocuments.verified, false)
        )
      )
      .returning();

    if (!doc) {
      throw new DatabaseError(
        "Document not found or already verified",
        "NOT_FOUND",
        "partnerDocument"
      );
    }

    await storage.delete(doc.frontImage, "private");
    if (doc.backImage !== null) {
      await storage.delete(doc.backImage, "private");
    }
    return { ok: true };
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
  getLocation: async (userId: string): Promise<PartnerLocationOutput | null> => {
    const partnerId = await resolvePartnerId(userId);

    const [location] = await db
      .select({
        partnerId: partnerLocations.partnerId,
        latitude: partnerLocations.latitude,
        longitude: partnerLocations.longitude,
        serviceRadiusKm: partnerLocations.serviceRadiusKm,
      })
      .from(partnerLocations)
      .where(eq(partnerLocations.partnerId, partnerId))
      .limit(1);

    return location ?? null;
  },

  // Base point + travel radius, set once (and editable). No live tracking.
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
        serviceRadiusKm: input.serviceRadiusKm,
      })
      .onConflictDoUpdate({
        target: [partnerLocations.partnerId],
        set: {
          latitude: input.latitude,
          longitude: input.longitude,
          serviceRadiusKm: input.serviceRadiusKm,
        },
      })
      .returning({
        partnerId: partnerLocations.partnerId,
        latitude: partnerLocations.latitude,
        longitude: partnerLocations.longitude,
        serviceRadiusKm: partnerLocations.serviceRadiusKm,
      });

    if (!location) {
      throw new DatabaseError(
        "Failed to update location",
        "UPDATE_FAILED",
        "partnerLocations"
      );
    }

    return location;
  },

  // Admin / Franchise / Staff
  listAll: async (
    input: OffsetPaginationParsed & {
      approvalStatus?: PartnerApprovalStatus;
      kycStatus?: KycStatus;
      status?: PartnerStatus;
      bookingId?: string;
    },
    franchiseId?: string
  ): Promise<OffsetPaginationResult<PartnerProfileListOutput>> => {
    const { page, pageSize, approvalStatus, kycStatus, status, bookingId } =
      input;

    const filters = [];
    if (franchiseId !== undefined) {
      filters.push(eq(partnerProfiles.franchiseId, franchiseId));
    }
    if (approvalStatus !== undefined) {
      filters.push(eq(partnerProfiles.approvalStatus, approvalStatus));
    }
    if (status !== undefined) {
      filters.push(eq(partnerProfiles.status, status));
    }
    if (kycStatus !== undefined) {
      // The same rule as deriveKycStatus, as SQL.
      const docs = (extra: SQL) =>
        sql`exists (select 1 from partner_documents pd where pd.partner_id = ${partnerProfiles.id} and ${extra})`;
      const anyDoc = sql`true`;
      const verified = sql`pd.verified`;
      const awaiting = sql`(not pd.verified and pd.rejection_reason is null)`;
      const kycFilters: Record<KycStatus, SQL> = {
        verified: docs(verified),
        not_submitted: sql`not ${docs(anyDoc)}`,
        pending: sql`not ${docs(verified)} and ${docs(awaiting)}`,
        rejected: sql`${docs(anyDoc)} and not ${docs(verified)} and not ${docs(awaiting)}`,
      };
      filters.push(kycFilters[kycStatus]);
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

    const result = await paginate({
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
          postalCode: partnerProfiles.postalCode,
          onlineStatus: partnerProfiles.onlineStatus,
          name: users.name,
          email: users.email,
          franchiseName: franchises.name,
        })
        .from(partnerProfiles)
        .innerJoin(users, eq(partnerProfiles.userId, users.id))
        .leftJoin(franchises, eq(franchises.id, partnerProfiles.franchiseId))
        .where(where)
        .orderBy(desc(partnerProfiles.createdAt)),
      countQuery: db
        .select({ value: count() })
        .from(partnerProfiles)
        .where(where),
      page,
      pageSize,
    });

    const ids = result.items.map((p) => p.id);
    const docs =
      ids.length === 0
        ? []
        : await db
            .select({
              partnerId: partnerDocuments.partnerId,
              verified: partnerDocuments.verified,
              rejectionReason: partnerDocuments.rejectionReason,
            })
            .from(partnerDocuments)
            .where(inArray(partnerDocuments.partnerId, ids));

    return {
      ...result,
      items: result.items.map((p) => ({
        ...p,
        kycStatus: deriveKycStatus(docs.filter((d) => d.partnerId === p.id)),
      })),
    };
  },

  get: async (id: string, franchiseId?: string): Promise<PartnerProfileOutput> => {
    const profile = await db.query.partnerProfiles.findFirst({
      where: { id },
    });
    if (
      !profile ||
      (franchiseId !== undefined && profile.franchiseId !== franchiseId)
    ) {
      throw new DatabaseError(
        "Partner profile not found",
        "NOT_FOUND",
        "partnerProfile"
      );
    }
    return profile;
  },

  listDocumentsByPartnerId: async (
    partnerId: string,
    franchiseId?: string
  ): Promise<PartnerDocumentOutput[]> => {
    await PartnerProfileService.get(partnerId, franchiseId);
    return await db.query.partnerDocuments.findMany({
      where: { partnerId },
    });
  },

  updateApprovalStatus: async (
    partnerId: string,
    approvalStatus: PartnerApprovalStatus,
    actorId?: string,
    franchiseId?: string
  ): Promise<PartnerProfileOutput> => {
    const existing = await PartnerProfileService.get(partnerId, franchiseId);
    const [updated] = await db
      .update(partnerProfiles)
      .set({
        approvalStatus,
        ...(approvalStatus === "approved" && actorId !== undefined
          ? { approvedBy: actorId }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(partnerProfiles.id, existing.id))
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
    status: PartnerStatus,
    franchiseId?: string
  ): Promise<PartnerProfileOutput> => {
    const existing = await PartnerProfileService.get(partnerId, franchiseId);
    const [updated] = await db
      .update(partnerProfiles)
      .set({ status, updatedAt: new Date() })
      .where(eq(partnerProfiles.id, existing.id))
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

  // The "commission" the admin sets is the PARTNER SHARE of a job (platform
  // wide). A franchise can set its own; that wins. Applies to newly completed
  // jobs only; earlier earnings keep the rates frozen on them.
  getCommission: async () => {
    const [row] = await db
      .select({ value: platformSettings.partnerSharePercentage })
      .from(platformSettings)
      .limit(1);
    return {
      commissionPercentage: row?.value ?? DEFAULT_PARTNER_SHARE,
      updated: 0,
    };
  },

  setCommission: async (partnerSharePercentage: string) =>
    await db.transaction(async (tx) => {
      const [existing] = await tx.select({ id: platformSettings.id }).from(platformSettings).limit(1);
      await (existing
        ? tx
            .update(platformSettings)
            .set({ partnerSharePercentage })
            .where(eq(platformSettings.id, existing.id))
        : tx.insert(platformSettings).values({ partnerSharePercentage }));
      return { commissionPercentage: partnerSharePercentage, updated: 0 };
    }),

  verifyDocument: async (
    documentId: string,
    verified: boolean,
    adminUserId: string,
    reason?: string,
    franchiseId?: string
  ): Promise<PartnerDocumentOutput> => {
    const doc = await db.query.partnerDocuments.findFirst({
      where: { id: documentId },
    });
    if (!doc) {
      throw new DatabaseError(
        "Partner document not found",
        "NOT_FOUND",
        "partnerDocument"
      );
    }
    await PartnerProfileService.get(doc.partnerId, franchiseId);

    // A document can be verified only when its images are really stored.
    if (verified) {
      const keys = [doc.frontImage, doc.backImage].filter(
        (key): key is string => typeof key === "string" && key !== ""
      );
      const stored = await Promise.all(
        keys.map(async (key) => await storage.exists(key, "private"))
      );
      if (keys.length === 0 || stored.includes(false)) {
        throw new ORPCError("BAD_REQUEST", {
          message:
            "This document has no image on file, so it cannot be verified. Ask the partner to upload it again.",
        });
      }
    }

    const [updated] = await db
      .update(partnerDocuments)
      .set({
        verified,
        verifiedBy: verified ? adminUserId : null,
        verifiedAt: verified ? new Date() : null,
        rejectionReason: verified ? null : (reason ?? null),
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

  /** The stored bytes of one side of a document (scope checked like getDocumentImageUrls). */
  getDocumentImage: async (
    documentId: string,
    side: "front" | "back",
    franchiseId?: string
  ) => {
    const doc = await db.query.partnerDocuments.findFirst({
      where: { id: documentId },
    });
    if (!doc) {
      throw new DatabaseError(
        "Partner document not found",
        "NOT_FOUND",
        "partnerDocument"
      );
    }
    await PartnerProfileService.get(doc.partnerId, franchiseId);
    const key = side === "front" ? doc.frontImage : doc.backImage;
    if (key === null || key === "") {
      throw new DatabaseError("Image not found", "NOT_FOUND", "partnerDocument");
    }
    return await storage.getPrivateObject(key);
  },

  getDocumentImageUrls: async (
    documentId: string,
    franchiseId?: string
  ): Promise<{ front: string; back: string | null }> => {
    const doc = await db.query.partnerDocuments.findFirst({
      where: { id: documentId },
    });
    if (!doc) {
      throw new DatabaseError(
        "Partner document not found",
        "NOT_FOUND",
        "partnerDocument"
      );
    }
    await PartnerProfileService.get(doc.partnerId, franchiseId);
    // Same-origin paths served by `GET /api/partner-documents/:id/:side`: a signed
    // storage URL points at the server's own localhost, which no browser can open.
    return {
      front: `/api/partner-documents/${doc.id}/front`,
      back: doc.backImage === null ? null : `/api/partner-documents/${doc.id}/back`,
    };
  },
};
