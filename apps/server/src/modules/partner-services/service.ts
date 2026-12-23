import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { partnerProfiles, partnerServices } from "@repo/db/schema";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import type {
  CreatePartnerServiceParsed,
  PartnerServiceOutput,
} from "@repo/schemas/partner-service";
import { and, count, desc, eq } from "drizzle-orm";

import { assertPackagesVisible } from "@/lib/catalog-scope";
import { assertPackagesEnabled } from "@/lib/franchise-services";
import { paginate } from "@/utils/pagination";

async function resolveApprovedPartnerId(userId: string): Promise<string> {
  const profile = await db.query.partnerProfiles.findFirst({
    where: { userId },
    columns: { id: true, approvalStatus: true },
  });

  if (!profile) {
    throw new DatabaseError(
      "Partner profile not found",
      "NOT_FOUND",
      "partnerProfile"
    );
  }

  if (profile.approvalStatus !== "approved") {
    throw new ORPCError("FORBIDDEN", {
      message: "Your profile must be approved before you can manage services",
    });
  }

  return profile.id;
}

export const PartnerServicesService = {
  add: async (
    input: CreatePartnerServiceParsed,
    userId: string
  ): Promise<PartnerServiceOutput> => {
    const partnerId = await resolveApprovedPartnerId(userId);

    // A partner can offer global services and their own franchise's, not another franchise's,
    // and not one their franchise switched off.
    const [partner] = await db
      .select({ franchiseId: partnerProfiles.franchiseId })
      .from(partnerProfiles)
      .where(eq(partnerProfiles.id, partnerId))
      .limit(1);
    if (partner) {
      await assertPackagesVisible(db, partner.franchiseId, [input.packageId]);
      await assertPackagesEnabled(db, partner.franchiseId, [input.packageId]);
    }

    const [service] = await db
      .insert(partnerServices)
      .values({ ...input, partnerId })
      .returning();

    if (!service) {
      throw new DatabaseError(
        "Failed to add partner service",
        "INSERT_FAILED",
        "partnerService"
      );
    }

    return service;
  },

  remove: async (id: string, userId: string): Promise<PartnerServiceOutput> => {
    const partnerId = await resolveApprovedPartnerId(userId);

    const [deleted] = await db
      .delete(partnerServices)
      .where(
        and(
          eq(partnerServices.id, id),
          eq(partnerServices.partnerId, partnerId)
        )
      )
      .returning();

    if (!deleted) {
      throw new DatabaseError(
        "Partner service not found",
        "NOT_FOUND",
        "partnerService"
      );
    }

    return deleted;
  },

  list: async (
    input: OffsetPaginationParsed,
    userId: string
  ): Promise<OffsetPaginationResult<PartnerServiceOutput>> => {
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

    const { page, pageSize } = input;
    const where = eq(partnerServices.partnerId, profile.id);

    return await paginate({
      query: db
        .select()
        .from(partnerServices)
        .where(where)
        // Rows added together share a timestamp: the id keeps their order stable.
        .orderBy(desc(partnerServices.createdAt), desc(partnerServices.id)),
      countQuery: db
        .select({ value: count() })
        .from(partnerServices)
        .where(where),
      page,
      pageSize,
    });
  },

  toggleActive: async (
    id: string,
    isActive: boolean,
    userId: string
  ): Promise<PartnerServiceOutput> => {
    const partnerId = await resolveApprovedPartnerId(userId);

    const [updated] = await db
      .update(partnerServices)
      .set({ isActive })
      .where(
        and(
          eq(partnerServices.id, id),
          eq(partnerServices.partnerId, partnerId)
        )
      )
      .returning();

    if (!updated) {
      throw new DatabaseError(
        "Partner service not found",
        "NOT_FOUND",
        "partnerService"
      );
    }

    return updated;
  },
};
