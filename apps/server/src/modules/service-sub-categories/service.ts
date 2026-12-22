import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { serviceCategories, serviceSubCategories } from "@repo/db/schema";
import type { IdOrSlugInputParsed } from "@repo/schemas/global";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import type {
  CreateServiceSubCategoryInput,
  ServiceSubCategoryOutput,
  UpdateServiceSubCategoryInput,
} from "@repo/schemas/service-sub-category";
import { slugify } from "@repo/shared/utils/slug";
import type { SQL } from "drizzle-orm";
import { eq, count, and, desc, notInArray } from "drizzle-orm";

import { assertEditable, assertParentUsable, hiddenFor, visibleTo } from "@/lib/catalog-scope";
import type { Viewer, WriteScope } from "@/lib/catalog-scope";
import { imageUploader } from "@/utils/image-uploader";
import { paginate } from "@/utils/pagination";

export const ServiceSubCategoryService = {
  create: async (
    input: CreateServiceSubCategoryInput,
    scope: WriteScope = {}
  ): Promise<ServiceSubCategoryOutput> => {
    await assertParentUsable(serviceCategories, input.categoryId, scope);
    return await imageUploader.publicWithRollback(
      input.image === null ? [] : [input.image],
      "service-sub-categories",
      async ([uploadedResult]) => {
        const [serviceSubCategory] = await db
          .insert(serviceSubCategories)
          .values({
            ...input,
            franchiseId: scope.franchiseId ?? null,
            image: uploadedResult?.url ?? null,
            slug: slugify(input.name),
          })
          .returning();

        if (!serviceSubCategory) {
          throw new DatabaseError(
            "Failed to create service sub category",
            "INSERT_FAILED",
            "serviceSubCategories"
          );
        }

        return serviceSubCategory;
      },
      slugify(input.name)
    );
  },

  update: async (
    input: UpdateServiceSubCategoryInput,
    scope: WriteScope = {}
  ): Promise<ServiceSubCategoryOutput> => {
    const { id, ...rest } = input;
    await assertEditable(serviceSubCategories, id, scope);

    const existing = await ServiceSubCategoryService.get({ id });

    return await imageUploader.updatePublicWithRollback({
      image: input.image,
      existingImage: existing.image,
      folder: "service-sub-categories",
      slug: slugify(rest.name ?? existing.name),
      callback: async (newImageUrl) => {
        const [updated] = await db
          .update(serviceSubCategories)
          .set({
            ...rest,
            ...(newImageUrl === undefined ? {} : { image: newImageUrl }),
            slug:
              typeof rest.name === "string" ? slugify(rest.name) : undefined,
          })
          .where(eq(serviceSubCategories.id, id))
          .returning();

        if (!updated) {
          throw new DatabaseError(
            "Failed to update service sub category",
            "NOT_FOUND",
            "serviceCategories"
          );
        }

        return updated;
      },
    });
  },

  list: async (
    input: OffsetPaginationParsed & { category?: IdOrSlugInputParsed },
    viewer: Viewer = { all: true }
  ): Promise<OffsetPaginationResult<ServiceSubCategoryOutput>> => {
    const { page, pageSize, category } = input;

    const filters: SQL[] = [];

    if (category) {
      if ("id" in category) {
        filters.push(eq(serviceCategories.id, category.id));
      }
      if ("slug" in category) {
        filters.push(eq(serviceCategories.slug, category.slug));
      }
    }

    filters.push(
      ...[
        visibleTo(serviceSubCategories.franchiseId, viewer),
        visibleTo(serviceCategories.franchiseId, viewer),
      ].filter((f): f is SQL => f !== undefined)
    );
    // A sub-category whose services this franchise all switched off is not shown in its area.
    const hidden = await hiddenFor(viewer);
    if (hidden.subCategoryIds.length > 0) {
      filters.push(notInArray(serviceSubCategories.id, hidden.subCategoryIds));
    }
    if (hidden.categoryIds.length > 0) {
      filters.push(notInArray(serviceCategories.id, hidden.categoryIds));
    }
    const where = and(...filters);

    return await paginate({
      query: db
        .select({
          id: serviceSubCategories.id,
          categoryId: serviceSubCategories.categoryId,
          name: serviceSubCategories.name,
          slug: serviceSubCategories.slug,
          description: serviceSubCategories.description,
          image: serviceSubCategories.image,
          isActive: serviceSubCategories.isActive,
          franchiseId: serviceSubCategories.franchiseId,
          createdAt: serviceSubCategories.createdAt,
          updatedAt: serviceSubCategories.updatedAt,
        })
        .from(serviceSubCategories)
        .innerJoin(
          serviceCategories,
          eq(serviceSubCategories.categoryId, serviceCategories.id)
        )
        .where(where)
        .orderBy(desc(serviceSubCategories.name)),
      countQuery: db
        .select({ value: count() })
        .from(serviceSubCategories)
        .innerJoin(
          serviceCategories,
          eq(serviceSubCategories.categoryId, serviceCategories.id)
        )
        .where(where),
      page,
      pageSize,
    });
  },

  get: async (
    input: IdOrSlugInputParsed
  ): Promise<ServiceSubCategoryOutput> => {
    const serviceSubCategory = await db.query.serviceSubCategories.findFirst({
      where: { ...input },
    });

    if (!serviceSubCategory) {
      throw new DatabaseError(
        "Failed to get service sub category",
        "NOT_FOUND",
        "serviceCategories"
      );
    }

    return serviceSubCategory;
  },
};
