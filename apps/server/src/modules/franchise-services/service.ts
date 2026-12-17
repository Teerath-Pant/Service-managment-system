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
  SetFranchiseServicePriceParsed,
  SetFranchiseServiceStatusParsed,
  SetManyFranchiseServiceStatusParsed,
} from "@repo/schemas/franchise-service";
import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import type { FranchiseServiceStatus } from "@repo/shared/enums";
import { and, asc, count, eq, ilike, inArray, isNull, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";

import { paginate } from "@/utils/pagination";

export const FranchiseCatalogService = {
  list: async (
    franchiseId: string,
    input: ListFranchiseServicesParsed
  ): Promise<OffsetPaginationResult<FranchiseServiceOutput>> => {
    // Row nahi hai to active.
    const effective = sql<FranchiseServiceStatus>`coalesce(${franchiseServices.status}, 'active')`;

    // Only admin-managed global catalog packages can be enabled/priced per franchise.
    const conditions: SQL[] = [
      eq(servicePackages.isActive, true),
      isNull(servicePackages.franchiseId),
    ];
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
          priceOverrideBase: franchiseServices.priceOverrideBase,
          priceOverrideDiscount: franchiseServices.priceOverrideDiscount,
          isOwn: sql<boolean>`${servicePackages.franchiseId} is not null`,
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
        and(
          inArray(servicePackages.id, ids),
          eq(servicePackages.isActive, true),
          isNull(servicePackages.franchiseId)
        )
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

  setPrice: async (franchiseId: string, input: SetFranchiseServicePriceParsed) => {
    const [pkg] = await db
      .select({ id: servicePackages.id, franchiseId: servicePackages.franchiseId })
      .from(servicePackages)
      .where(
        and(
          eq(servicePackages.id, input.packageId),
          eq(servicePackages.isActive, true),
          isNull(servicePackages.franchiseId)
        )
      );
    if (!pkg) {
      throw new ORPCError("BAD_REQUEST", { message: "This service is invalid or inactive" });
    }
    const [row] = await db
      .insert(franchiseServices)
      .values({
        franchiseId,
        packageId: input.packageId,
        priceOverrideBase: input.basePrice,
        priceOverrideDiscount: input.discountPrice,
      })
      .onConflictDoUpdate({
        target: [franchiseServices.franchiseId, franchiseServices.packageId],
        set: {
          priceOverrideBase: input.basePrice,
          priceOverrideDiscount: input.discountPrice,
          updatedAt: new Date(),
        },
      })
      .returning();
    return {
      packageId: input.packageId,
      priceOverrideBase: row?.priceOverrideBase ?? null,
      priceOverrideDiscount: row?.priceOverrideDiscount ?? null,
    };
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