import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { packageAddons } from "@repo/db/schema";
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
