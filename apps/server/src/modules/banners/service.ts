import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { banners } from "@repo/db/schema";
import type {
  BannerOutput,
  CreateBannerInput,
  UpdateBannerInput,
} from "@repo/schemas/banner";
import { and, asc, desc, eq, isNull, or } from "drizzle-orm";

import { imageUploader } from "@/utils/image-uploader";

const getBanner = async (id: string): Promise<BannerOutput> => {
  const [banner] = await db.select().from(banners).where(eq(banners.id, id));

  if (!banner) {
    throw new DatabaseError("Banner not found", "NOT_FOUND", "banners");
  }

  return banner;
};

export const BannerService = {
  create: async (input: CreateBannerInput): Promise<BannerOutput> =>
    await imageUploader.publicWithRollback(
      input.image === null ? [] : [input.image],
      "banners",
      async ([uploadedResult]) => {
        const [banner] = await db
          .insert(banners)
          .values({ ...input, image: uploadedResult?.url ?? null })
          .returning();

        if (!banner) {
          throw new DatabaseError(
            "Failed to create banner",
            "INSERT_FAILED",
            "banners"
          );
        }

        return banner;
      }
    ),

  update: async (input: UpdateBannerInput): Promise<BannerOutput> => {
    const { id, ...rest } = input;
    const existing = await getBanner(id);

    return await imageUploader.updatePublicWithRollback({
      image: input.image,
      existingImage: existing.image,
      folder: "banners",
      callback: async (newImageUrl) => {
        const [updated] = await db
          .update(banners)
          .set({
            ...rest,
            ...(newImageUrl === undefined ? {} : { image: newImageUrl }),
          })
          .where(eq(banners.id, id))
          .returning();

        if (!updated) {
          throw new DatabaseError(
            "Failed to update banner",
            "NOT_FOUND",
            "banners"
          );
        }

        return updated;
      },
    });
  },

  delete: async (id: string): Promise<{ ok: true }> => {
    await getBanner(id);
    await db.delete(banners).where(eq(banners.id, id));
    return { ok: true };
  },

  list: async (): Promise<BannerOutput[]> =>
    await db
      .select()
      .from(banners)
      .orderBy(asc(banners.sortOrder), desc(banners.createdAt)),

  forSubCategory: async (subCategoryId: string): Promise<BannerOutput[]> =>
    await db
      .select()
      .from(banners)
      .where(
        and(
          eq(banners.isActive, true),
          or(
            eq(banners.subCategoryId, subCategoryId),
            isNull(banners.subCategoryId)
          )
        )
      )
      .orderBy(asc(banners.sortOrder), desc(banners.createdAt)),
};
