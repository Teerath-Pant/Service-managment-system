import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { servicePackages, serviceSubCategories } from "@repo/db/schema";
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
import { eq, count, and, desc, getColumns } from "drizzle-orm";

import { imageUploader } from "@/utils/image-uploader";
import { paginate } from "@/utils/pagination";

export const ServicePackageService = {
  create: async (
    input: CreateServicePackageInput
  ): Promise<ServicePackageOutput> =>
    await imageUploader.publicWithRollback(
      input.image === null ? [] : [input.image],
      "service-packages",
      async ([uploadedResult]) => {
        const { basePrice, taxPercentage, discountPrice, ...rest } = input;
        const [created] = await db
          .insert(servicePackages)
          .values({
            ...rest,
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
    ),

  update: async (
    input: UpdateServicePackageInput
  ): Promise<ServicePackageOutput> => {
    const { id, basePrice, taxPercentage, discountPrice, ...rest } = input;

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
    }
  ): Promise<OffsetPaginationResult<ServicePackageOutput>> => {
    const { page, pageSize, subCategory, isFeatured } = input;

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

    const where = and(...filters);

    return await paginate({
      query: db
        .select({
          ...getColumns(servicePackages),
        })
        .from(servicePackages)
        .innerJoin(
          serviceSubCategories,
          eq(serviceSubCategories.id, servicePackages.subcategoryId)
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
        .where(where),
      page,
      pageSize,
    });
  },

  get: async (input: IdInputParsed): Promise<ServicePackageOutput> => {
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

    return row;
  },
};
