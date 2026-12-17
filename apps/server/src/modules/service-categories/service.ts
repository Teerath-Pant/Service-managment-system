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
import { eq, count, asc, and } from "drizzle-orm";

import { assertEditable, canSee, visibleTo } from "@/lib/catalog-scope";
import type { Viewer, WriteScope } from "@/lib/catalog-scope";
import {
  categoryHasEnabledPackage,
  disabledPackageIdSet,
} from "@/lib/franchise-services";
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
    viewer: Viewer = { all: true, filterEnabled: false }
  ): Promise<OffsetPaginationResult<ServiceCategoryOutput>> => {
    const { page, pageSize } = input;
    const visibilityFilter = visibleTo(serviceCategories.franchiseId, viewer);
    const enabledFilter =
      !viewer.all && viewer.filterEnabled && viewer.franchiseId !== null
        ? categoryHasEnabledPackage(viewer.franchiseId)
        : undefined;
    const filters = [visibilityFilter, enabledFilter].filter(
      (f) => f !== undefined
    );
    const where = filters.length === 0 ? undefined : and(...filters);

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

  homeFeatured: async (
    viewer: Viewer = { all: true, filterEnabled: false }
  ): Promise<
    (ServiceCategoryOutput & { packages: ServicePackageOutput[] })[]
  > => {
    const filterFranchiseId =
      !viewer.all && viewer.filterEnabled && viewer.franchiseId !== null
        ? viewer.franchiseId
        : null;
    const disabled =
      filterFranchiseId === null
        ? undefined
        : await disabledPackageIdSet(filterFranchiseId);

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

    const visiblePackages = results
      .filter((category) => canSee(category.franchiseId, viewer))
      .flatMap((category) =>
        category.subCategories
          .filter((sub) => canSee(sub.franchiseId, viewer))
          .flatMap((sub) =>
            sub.packages.filter(
              (pkg) =>
                canSee(pkg.franchiseId, viewer) &&
                (disabled === undefined || !disabled.has(pkg.id))
            )
          )
      );

    const overrides =
      !viewer.all && viewer.franchiseId !== null
        ? await franchisePriceOverrides(
            db,
            viewer.franchiseId,
            visiblePackages.map((pkg) => pkg.id)
          )
        : undefined;

    return results
      .filter((category) => canSee(category.franchiseId, viewer))
      .map((category) => {
        const packages = category.subCategories
          .filter((sub) => canSee(sub.franchiseId, viewer))
          .flatMap((sub) =>
            sub.packages
              .filter(
                (pkg) =>
                  canSee(pkg.franchiseId, viewer) &&
                  (disabled === undefined || !disabled.has(pkg.id))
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
          updatedAt: category.updatedAt,
          packages,
        };
      })
      .filter((category) => disabled === undefined || category.packages.length > 0);
  },
};
