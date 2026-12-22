import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { serviceCategories } from "@repo/db/schema";
import type { IdOrSlugInputParsed } from "@repo/schemas/global";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import type {
  CreateServiceCategoryInput,
  ServiceCategoryOutput,
  UpdateServiceCategoryInput,
} from "@repo/schemas/service-category";
import type { ServicePackageOutput } from "@repo/schemas/service-package";
import { slugify } from "@repo/shared/utils/slug";
import { and, eq, count, asc, notInArray } from "drizzle-orm";

import { assertEditable, canSee, hiddenFor, visibleTo } from "@/lib/catalog-scope";
import type { Viewer, WriteScope } from "@/lib/catalog-scope";
import { franchisePriceOverrides, withFranchisePrice } from "@/lib/pricing";

import { imageUploader } from "@/utils/image-uploader";
import { paginate } from "@/utils/pagination";

export const ServiceCategoryService = {
  create: async (
    input: CreateServiceCategoryInput,
    scope: WriteScope = {}
  ): Promise<ServiceCategoryOutput> =>
    await imageUploader.publicWithRollback(
      input.image === null ? [] : [input.image],
      "service-categories",
      async ([uploadedResult]) => {
        const [serviceCategory] = await db
          .insert(serviceCategories)
          .values({
            ...input,
            franchiseId: scope.franchiseId ?? null,
            image: uploadedResult?.url ?? null,
            slug: slugify(input.name),
          })
          .returning();

        if (!serviceCategory) {
          throw new DatabaseError(
            "Failed to create service category",
            "INSERT_FAILED",
            "serviceCategories"
          );
        }

        return serviceCategory;
      },
      slugify(input.name)
    ),

  update: async (
    input: UpdateServiceCategoryInput,
    scope: WriteScope = {}
  ): Promise<ServiceCategoryOutput> => {
    const { id, ...rest } = input;
    await assertEditable(serviceCategories, id, scope);

    const existing = await ServiceCategoryService.get({ id });

    return await imageUploader.updatePublicWithRollback({
      image: input.image,
      existingImage: existing.image,
      folder: "service-categories",
      slug: slugify(rest.name ?? existing.name),
      callback: async (newImageUrl) => {
        const [updated] = await db
          .update(serviceCategories)
          .set({
            ...rest,
            ...(newImageUrl === undefined ? {} : { image: newImageUrl }),
            slug:
              typeof rest.name === "string" ? slugify(rest.name) : undefined,
          })
          .where(eq(serviceCategories.id, id))
          .returning();

        if (!updated) {
          throw new DatabaseError(
            "Failed to update service category",
            "NOT_FOUND",
            "serviceCategories"
          );
        }

        return updated;
      },
    });
  },

  list: async (
    input: OffsetPaginationParsed,
    viewer: Viewer = { all: true }
  ): Promise<OffsetPaginationResult<ServiceCategoryOutput>> => {
    const { page, pageSize } = input;
    // A category whose services this franchise all switched off is not shown in its area.
    const hidden = await hiddenFor(viewer);
    const where = and(
      visibleTo(serviceCategories.franchiseId, viewer),
      hidden.categoryIds.length > 0
        ? notInArray(serviceCategories.id, hidden.categoryIds)
        : undefined
    );

    return await paginate({
      query: db
        .select()
        .from(serviceCategories)
        .where(where)
        .orderBy(asc(serviceCategories.sortOrder)),
      countQuery: db.select({ value: count() }).from(serviceCategories).where(where),
      page,
      pageSize,
    });
  },

  get: async (input: IdOrSlugInputParsed): Promise<ServiceCategoryOutput> => {
    const serviceCategory = await db.query.serviceCategories.findFirst({
      where: { ...input },
    });

    if (!serviceCategory) {
      throw new DatabaseError(
        "Failed to get service category",
        "NOT_FOUND",
        "serviceCategories"
      );
    }

    return serviceCategory;
  },

  homeFeatured: async (viewer: Viewer = { all: true }): Promise<
    (ServiceCategoryOutput & { packages: ServicePackageOutput[] })[]
  > => {
    const results = await db.query.serviceCategories.findMany({
      where: { isFeatured: true },
      orderBy: { sortOrder: "desc" },
      with: {
        subCategories: {
          where: { isActive: true },
          with: {
            packages: {
              where: { isActive: true },
            },
          },
        },
      },
    });

    // In a franchise area its own prices replace the global ones here too.
    const overrides =
      viewer.all || viewer.franchiseId === null
        ? undefined
        : await franchisePriceOverrides(
            db,
            viewer.franchiseId,
            results.flatMap((c) => c.subCategories.flatMap((s) => s.packages.map((p) => p.id)))
          );

    // What this franchise switched off is left out in its area.
    const hidden = await hiddenFor(viewer);
    const hiddenCategories = new Set(hidden.categoryIds);
    const hiddenSubCategories = new Set(hidden.subCategoryIds);
    const hiddenPackages = new Set(hidden.packageIds);

    return results
      .filter(
        (category) =>
          canSee(category.franchiseId, viewer) && !hiddenCategories.has(category.id)
      )
      .map((category) => {
      const packages = category.subCategories
        .filter(
          (sub) => canSee(sub.franchiseId, viewer) && !hiddenSubCategories.has(sub.id)
        )
        .flatMap((sub) =>
          sub.packages
            .filter(
              (pkg) => canSee(pkg.franchiseId, viewer) && !hiddenPackages.has(pkg.id)
            )
            .map((pkg) => withFranchisePrice(pkg, overrides?.get(pkg.id)))
        );
      return {
        id: category.id,
        name: category.name,
        slug: category.slug,
        icon: category.icon,
        image: category.image,
        isActive: category.isActive,
        isFeatured: category.isFeatured,
        sortOrder: category.sortOrder,
        createdAt: category.createdAt,
        franchiseId: category.franchiseId,
        updatedAt: category.updatedAt,
        packages,
      };
    });
  },
};
