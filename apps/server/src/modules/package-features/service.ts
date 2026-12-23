import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { packageFeatures } from "@repo/db/schema";
import type { IdInputParsed } from "@repo/schemas/global";
import type {
  CreatePackageFeatureParsed,
  PackageFeatureOutput,
  UpdatePackageFeatureParsed,
} from "@repo/schemas/package-feature";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import type { SQL } from "drizzle-orm";
import { eq, count, and, asc } from "drizzle-orm";

import { paginate } from "@/utils/pagination";

export const PackageFeatureService = {
  create: async (
    input: CreatePackageFeatureParsed
  ): Promise<PackageFeatureOutput> => {
    const [created] = await db
      .insert(packageFeatures)
      .values(input)
      .returning();

    if (!created) {
      throw new DatabaseError(
        "Failed to create package feature",
        "INSERT_FAILED",
        "packageFeatures"
      );
    }

    return created;
  },

  update: async (
    input: UpdatePackageFeatureParsed
  ): Promise<PackageFeatureOutput> => {
    const { id, ...rest } = input;

    const [updated] = await db
      .update(packageFeatures)
      .set(rest)
      .where(eq(packageFeatures.id, id))
      .returning();

    if (!updated) {
      throw new DatabaseError(
        "Failed to update package feature",
        "NOT_FOUND",
        "packageFeatures"
      );
    }

    return updated;
  },

  delete: async (id: string): Promise<{ ok: true }> => {
    const deleted = await db
      .delete(packageFeatures)
      .where(eq(packageFeatures.id, id))
      .returning({ id: packageFeatures.id });

    if (deleted.length === 0) {
      throw new DatabaseError(
        "Package feature not found",
        "NOT_FOUND",
        "packageFeatures"
      );
    }

    return { ok: true };
  },

  list: async (
    input: OffsetPaginationParsed & { package: IdInputParsed }
  ): Promise<OffsetPaginationResult<PackageFeatureOutput>> => {
    const { page, pageSize, package: pkg } = input;

    const filters: SQL[] = [eq(packageFeatures.packageId, pkg.id)];

    const where = and(...filters);

    return await paginate({
      query: db
        .select()
        .from(packageFeatures)
        .where(where)
        .orderBy(asc(packageFeatures.displayOrder)),
      countQuery: db
        .select({ value: count() })
        .from(packageFeatures)
        .where(where),
      page,
      pageSize,
    });
  },

  get: async (input: IdInputParsed): Promise<PackageFeatureOutput> => {
    const row = await db.query.packageFeatures.findFirst({
      where: { ...input },
    });

    if (!row) {
      throw new DatabaseError(
        "Failed to get package feature",
        "NOT_FOUND",
        "packageFeatures"
      );
    }

    return row;
  },
};
