import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  serviceCategories,
  servicePackages,
  serviceSubCategories,
} from "@repo/db/schema";
import { slugify } from "@repo/shared/utils/slug";
import type { IdInputParsed, IdOrSlugInputParsed } from "@repo/schemas/global";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import type {
  CreateServicePackageInput,
  ServicePackageOutput,
  UpdateServicePackageInput,
} from "@repo/schemas/service-package";
import type { SQL } from "drizzle-orm";
import { eq, count, and, desc, getColumns, notInArray, sql } from "drizzle-orm";

import {
  assertEditable,
  assertParentUsable,
  canSee,
  hiddenFor,
  visibleTo,
} from "@/lib/catalog-scope";
import type { Viewer, WriteScope } from "@/lib/catalog-scope";
import { franchisePriceOverrides, withFranchisePrice } from "@/lib/pricing";
import { imageUploader } from "@/utils/image-uploader";
import { paginate } from "@/utils/pagination";

export const ServicePackageService = {
  create: async (
    input: CreateServicePackageInput,
    scope: WriteScope = {}
  ): Promise<ServicePackageOutput> => {
    await assertParentUsable(serviceSubCategories, input.subcategoryId, scope);
    return await imageUploader.publicWithRollback(
      input.image === null ? [] : [input.image],
      "service-packages",
      async ([uploadedResult]) => {
        const { basePrice, taxPercentage, discountPrice, ...rest } = input;
        const [created] = await db
          .insert(servicePackages)
          .values({
            ...rest,
            franchiseId: scope.franchiseId ?? null,
            image: uploadedResult?.url,
            basePrice: basePrice.toString(),
            discountPrice: discountPrice?.toString(),
            taxPercentage: taxPercentage.toString(),
          })
          .returning();

        if (!created) {
          throw new DatabaseError(
            "Failed to create service package",
            "INSERT_FAILED",
            "servicePackages"
          );
        }

        return created;
      },
      slugify(input.name)
    );
  },

  update: async (
    input: UpdateServicePackageInput,
    scope: WriteScope = {}
  ): Promise<ServicePackageOutput> => {
    const { id, basePrice, taxPercentage, discountPrice, ...rest } = input;
    await assertEditable(servicePackages, id, scope);

    const existing = await ServicePackageService.get({ id });

    return await imageUploader.updatePublicWithRollback({
      image: input.image,
      existingImage: existing.image,
      folder: "service-packages",
      slug: slugify(rest.name ?? existing.name),
      callback: async (newImageUrl) => {
        const [updated] = await db
          .update(servicePackages)
          .set({
            ...rest,
            ...(newImageUrl === undefined ? {} : { image: newImageUrl }),
            basePrice: basePrice?.toString(),
            discountPrice: discountPrice?.toString(),
            taxPercentage: taxPercentage?.toString(),
          })
          .where(eq(servicePackages.id, id))
          .returning();

        if (!updated) {
          throw new DatabaseError(
            "Failed to update service package",
            "NOT_FOUND",
            "servicePackages"
          );
        }

        return updated;
      },
    });
  },

  list: async (
    input: OffsetPaginationParsed & {
      subCategory?: IdOrSlugInputParsed;
      isFeatured?: boolean;
      search?: string;
    },
    viewer: Viewer = { all: true }
  ): Promise<OffsetPaginationResult<ServicePackageOutput>> => {
    const { page, pageSize, subCategory, isFeatured, search } = input;

    const filters: SQL[] = [];

    if (subCategory) {
      if ("id" in subCategory) {
        filters.push(eq(serviceSubCategories.id, subCategory.id));
      }
      if ("slug" in subCategory) {
        filters.push(eq(serviceSubCategories.slug, subCategory.slug));
      }
    }

    if (isFeatured !== undefined) {
      filters.push(eq(servicePackages.isFeatured, isFeatured));
    }

    // Every typed word must start a word of the name, description, sub-category or category
    // ("ac" finds "AC repair", not "surface"). ponytail: regex scan, add a trigram/tsvector index if the catalog grows large.
    const words = (search ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length) {
      filters.push(eq(servicePackages.isActive, true));
      const text = sql`(${servicePackages.name} || ' ' || coalesce(${servicePackages.description}, '') || ' ' || ${serviceSubCategories.name} || ' ' || ${serviceCategories.name})`;
      for (const word of words) {
        filters.push(
          sql`${text} ~* ${"\\m" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`
        );
      }
    }

    filters.push(
      ...[
        visibleTo(servicePackages.franchiseId, viewer),
        visibleTo(serviceSubCategories.franchiseId, viewer),
      ].filter((f): f is SQL => f !== undefined)
    );
    // What this franchise switched off is not offered in its area.
    const hidden = await hiddenFor(viewer);
    if (hidden.packageIds.length > 0) {
      filters.push(notInArray(servicePackages.id, hidden.packageIds));
    }
    const where = and(...filters);

    const result = await paginate({
      query: db
        .select({
          ...getColumns(servicePackages),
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
        .where(where)
        .orderBy(desc(servicePackages.name)),
      countQuery: db
        .select({ value: count() })
        .from(servicePackages)
        .innerJoin(
          serviceSubCategories,
          eq(serviceSubCategories.id, servicePackages.subcategoryId)
        )
        .innerJoin(
          serviceCategories,
          eq(serviceCategories.id, serviceSubCategories.categoryId)
        )
        .where(where),
      page,
      pageSize,
    });

    // In a franchise area the franchise's own prices replace the global ones.
    if (viewer.all || viewer.franchiseId === null) {
      return result;
    }
    const overrides = await franchisePriceOverrides(
      db,
      viewer.franchiseId,
      result.items.map((item) => item.id)
    );
    return {
      ...result,
      items: result.items.map((item) =>
        withFranchisePrice(item, overrides.get(item.id))
      ),
    };
  },

  get: async (
    input: IdInputParsed,
    viewer: Viewer = { all: true }
  ): Promise<ServicePackageOutput> => {
    const row = await db.query.servicePackages.findFirst({
      where: { ...input },
    });

    if (!row) {
      throw new DatabaseError(
        "Failed to get service packages",
        "NOT_FOUND",
        "serviceCategories"
      );
    }

    // Another franchise's own service, or one this franchise switched off, is not visible here.
    const hidden = await hiddenFor(viewer);
    if (!canSee(row.franchiseId, viewer) || hidden.packageIds.includes(row.id)) {
      throw new DatabaseError(
        "Failed to get service packages",
        "NOT_FOUND",
        "serviceCategories"
      );
    }

    if (viewer.all || viewer.franchiseId === null) {
      return row;
    }
    const overrides = await franchisePriceOverrides(db, viewer.franchiseId, [row.id]);
    return withFranchisePrice(row, overrides.get(row.id));
  },
};
