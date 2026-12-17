import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import {
  franchiseServices,
  serviceCategories,
  servicePackages,
  serviceSubCategories,
} from "@repo/db/schema";
import type {
  FranchiseServiceOutput,
  ListFranchiseServicesParsed,
  SetFranchiseServiceStatusParsed,
  SetManyFranchiseServiceStatusParsed,
} from "@repo/schemas/franchise-service";
import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import type { FranchiseServiceStatus } from "@repo/shared/enums";
import { and, asc, count, eq, ilike, inArray, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";

import { paginate } from "@/utils/pagination";

export const FranchiseCatalogService = {
  list: async (
    franchiseId: string,
    input: ListFranchiseServicesParsed
  ): Promise<OffsetPaginationResult<FranchiseServiceOutput>> => {
    // Row nahi hai to active.
    const effective = sql<FranchiseServiceStatus>`coalesce(${franchiseServices.status}, 'active')`;

    const conditions: SQL[] = [eq(servicePackages.isActive, true)];
    conditions.push(
      input.status === undefined
        ? sql`${effective} <> 'removed'`
        : sql`${effective} = ${input.status}`
    );
    if (input.subCategoryId !== undefined) {
      conditions.push(eq(servicePackages.subcategoryId, input.subCategoryId));
    }
    const search = input.search?.trim();
    if (search !== undefined && search.length > 0) {
      const escaped = search.replaceAll(/[\\%_]/gu, String.raw`\$&`);
      conditions.push(ilike(servicePackages.name, `%${escaped}%`));
    }
    const where = and(...conditions);

    const ownRow = and(
      eq(franchiseServices.packageId, servicePackages.id),
      eq(franchiseServices.franchiseId, franchiseId)
    );

    return await paginate({
      query: db
        .select({
          packageId: servicePackages.id,
          packageName: servicePackages.name,
          image: servicePackages.image,
          durationMinutes: servicePackages.durationMinutes,
          basePrice: servicePackages.basePrice,
          discountPrice: servicePackages.discountPrice,
          subCategoryId: serviceSubCategories.id,
          subCategoryName: serviceSubCategories.name,
          categoryId: serviceCategories.id,
          categoryName: serviceCategories.name,
          status: effective,
        })
        .from(servicePackages)
        .innerJoin(
          serviceSubCategories,
          eq(serviceSubCategories.id, servicePackages.subcategoryId)
        )
        .innerJoin(
          serviceCategories,
          eq(serviceCategories.id, serviceSubCategories.categoryId)
        )
        .leftJoin(franchiseServices, ownRow)
        .where(where)
        .orderBy(
          asc(serviceCategories.name),
          asc(serviceSubCategories.name),
          asc(servicePackages.name)
        ),
      countQuery: db
        .select({ value: count() })
        .from(servicePackages)
        .leftJoin(franchiseServices, ownRow)
        .where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
  },

  setMany: async (
    franchiseId: string,
    input: SetManyFranchiseServiceStatusParsed
  ): Promise<{ updated: number }> => {
    const ids = [...new Set(input.packageIds)];

    const found = await db
      .select({ id: servicePackages.id })
      .from(servicePackages)
      .where(
        and(inArray(servicePackages.id, ids), eq(servicePackages.isActive, true))
      );
    if (found.length !== ids.length) {
      throw new ORPCError("BAD_REQUEST", {
        message: "One or more services are invalid or inactive",
      });
    }

    await db
      .insert(franchiseServices)
      .values(
        ids.map((packageId) => ({ franchiseId, packageId, status: input.status }))
      )
      .onConflictDoUpdate({
        target: [franchiseServices.franchiseId, franchiseServices.packageId],
        set: { status: input.status, updatedAt: new Date() },
      });

    return { updated: ids.length };
  },

  setStatus: async (
    franchiseId: string,
    input: SetFranchiseServiceStatusParsed
  ): Promise<{ packageId: string; status: FranchiseServiceStatus }> => {
    await FranchiseCatalogService.setMany(franchiseId, {
      packageIds: [input.packageId],
      status: input.status,
    });
    return { packageId: input.packageId, status: input.status };
  },
};