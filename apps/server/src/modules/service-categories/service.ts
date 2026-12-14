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
import { eq, count, asc } from "drizzle-orm";

import { imageUploader } from "@/utils/image-uploader";
import { paginate } from "@/utils/pagination";

export const ServiceCategoryService = {
  create: async (
    input: CreateServiceCategoryInput
  ): Promise<ServiceCategoryOutput> =>
    await imageUploader.publicWithRollback(
      input.image === null ? [] : [input.image],
      "service-categories",
      async ([uploadedResult]) => {
        const [serviceCategory] = await db
          .insert(serviceCategories)
          .values({
            ...input,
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
    input: UpdateServiceCategoryInput
  ): Promise<ServiceCategoryOutput> => {
    const { id, ...rest } = input;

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
    input: OffsetPaginationParsed
  ): Promise<OffsetPaginationResult<ServiceCategoryOutput>> => {
    const { page, pageSize } = input;

    return await paginate({
      query: db
        .select()
        .from(serviceCategories)
        .orderBy(asc(serviceCategories.sortOrder)),
      countQuery: db.select({ value: count() }).from(serviceCategories),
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

  homeFeatured: async (): Promise<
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

    return results.map((category) => {
      const packages = category.subCategories.flatMap((sub) => sub.packages);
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
    });
  },
};
