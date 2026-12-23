import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { bookingAddons, packageAddons } from "@repo/db/schema";
import { ORPCError } from "@orpc/server";
import type { IdInputParsed } from "@repo/schemas/global";
import type {
  CreatePackageAddonParsed,
  PackageAddonOutput,
  UpdatePackageAddonParsed,
} from "@repo/schemas/package-addon";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import type { SQL } from "drizzle-orm";
import { eq, count, and, asc } from "drizzle-orm";

import { paginate } from "@/utils/pagination";

export const PackageAddonService = {
  create: async (
    input: CreatePackageAddonParsed
  ): Promise<PackageAddonOutput> => {
    const [created] = await db.insert(packageAddons).values(input).returning();

    if (!created) {
      throw new DatabaseError(
        "Failed to create package addon",
        "INSERT_FAILED",
        "packageAddons"
      );
    }

    return created;
  },

  update: async (
    input: UpdatePackageAddonParsed
  ): Promise<PackageAddonOutput> => {
    const { id, ...rest } = input;

    const [updated] = await db
      .update(packageAddons)
      .set(rest)
      .where(eq(packageAddons.id, id))
      .returning();

    if (!updated) {
      throw new DatabaseError(
        "Failed to update package addon",
        "NOT_FOUND",
        "packageAddons"
      );
    }

    return updated;
  },

  delete: async (id: string): Promise<{ ok: true }> => {
    // A booked addon is part of the booking's record, so it stays; turn it inactive instead.
    const [booked] = await db
      .select({ id: bookingAddons.id })
      .from(bookingAddons)
      .where(eq(bookingAddons.addonId, id))
      .limit(1);
    if (booked) {
      throw new ORPCError("BAD_REQUEST", {
        message:
          "This addon is part of existing bookings, so it cannot be deleted. Turn it inactive instead.",
      });
    }

    const deleted = await db
      .delete(packageAddons)
      .where(eq(packageAddons.id, id))
      .returning({ id: packageAddons.id });

    if (deleted.length === 0) {
      throw new DatabaseError(
        "Package addon not found",
        "NOT_FOUND",
        "packageAddons"
      );
    }

    return { ok: true };
  },

  list: async (
    input: OffsetPaginationParsed & { package: IdInputParsed }
  ): Promise<OffsetPaginationResult<PackageAddonOutput>> => {
    const { page, pageSize, package: pkg } = input;

    const filters: SQL[] = [eq(packageAddons.packageId, pkg.id)];

    const where = and(...filters);

    return await paginate({
      query: db
        .select()
        .from(packageAddons)
        .where(where)
        .orderBy(asc(packageAddons.name)),
      countQuery: db
        .select({ value: count() })
        .from(packageAddons)
        .where(where),
      page,
      pageSize,
    });
  },

  get: async (input: IdInputParsed): Promise<PackageAddonOutput> => {
    const row = await db.query.packageAddons.findFirst({
      where: { ...input },
    });

    if (!row) {
      throw new DatabaseError(
        "Failed to get package addon",
        "NOT_FOUND",
        "packageAddons"
      );
    }

    return row;
  },
};
