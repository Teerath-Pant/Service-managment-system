import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { banners } from "@repo/db/schema";
import type {
  BannerOutput,
  CreateBannerInput,
  UpdateBannerInput,
} from "@repo/schemas/banner";
import { and, asc, desc, eq, isNull, or } from "drizzle-orm";
import { ORPCError } from "@orpc/server";


import { imageUploader } from "@/utils/image-uploader";

// franchiseId = the franchise team member's franchise; undefined = admin (global banners).
const getBanner = async (
  id: string,
  franchiseId?: string
): Promise<BannerOutput> => {
  const [banner] = await db.select().from(banners).where(eq(banners.id, id));

  if (!banner) {
    throw new DatabaseError("Banner not found", "NOT_FOUND", "banners");
  }
  if (franchiseId !== undefined && banner.franchiseId !== franchiseId) {
    throw new ORPCError("FORBIDDEN", {
      message: "This banner belongs to someone else.",
    });
  }

  return banner;
};

export const BannerService = {
  create: async (
    input: CreateBannerInput,
    franchiseId?: string
  ): Promise<BannerOutput> =>
    await imageUploader.publicWithRollback(
      input.image === null ? [] : [input.image],
      "banners",
      async ([uploadedResult]) => {
        const [banner] = await db
          .insert(banners)
          .values({
            ...input,
            franchiseId: franchiseId ?? null,
            image: uploadedResult?.url ?? null,
          })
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

  update: async (
    input: UpdateBannerInput,
    franchiseId?: string
  ): Promise<BannerOutput> => {
    const { id, ...rest } = input;
    const existing = await getBanner(id, franchiseId);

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

  delete: async (id: string, franchiseId?: string): Promise<{ ok: true }> => {
    await getBanner(id, franchiseId);
    await db.delete(banners).where(eq(banners.id, id));
    return { ok: true };
  },

  list: async (franchiseId?: string): Promise<BannerOutput[]> =>
    await db
      .select()
      .from(banners)
      .where(
        franchiseId === undefined
          ? undefined
          : or(isNull(banners.franchiseId), eq(banners.franchiseId, franchiseId))
      )
      .orderBy(asc(banners.sortOrder), desc(banners.createdAt)),

  forSubCategory: async (
    subCategoryId: string,
    franchiseId?: string
  ): Promise<BannerOutput[]> => {
    return await db
      .select()
      .from(banners)
      .where(
        and(
          eq(banners.isActive, true),
          or(
            eq(banners.subCategoryId, subCategoryId),
            isNull(banners.subCategoryId)
          ),
          // Global banners, plus the ones of the franchise serving this area.
          franchiseId === undefined
            ? isNull(banners.franchiseId)
            : or(isNull(banners.franchiseId), eq(banners.franchiseId, franchiseId))
        )
      )
      .orderBy(asc(banners.sortOrder), desc(banners.createdAt));
  },

  forHome: async (franchiseId?: string): Promise<BannerOutput[]> =>
    await db
      .select()
      .from(banners)
      .where(
        and(
          eq(banners.isActive, true),
          // Global banners, plus the ones of the franchise serving this area.
          franchiseId === undefined
            ? isNull(banners.franchiseId)
            : or(isNull(banners.franchiseId), eq(banners.franchiseId, franchiseId))
        )
      )
      .orderBy(asc(banners.sortOrder), desc(banners.createdAt)),
};
