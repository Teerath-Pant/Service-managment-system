// oxlint-disable promise/prefer-await-to-callbacks node/callback-return
import { env } from "@repo/env/server";

import { logger } from "@/lib/logger";
import { storage } from "@/lib/storage";

import { validateBase64Image } from "./base64";

export type ImageUploadErrorCode = "IMAGE_UPLOAD_FAILED" | "INVALID_IMAGE";

export class ImageUploadError extends Error {
  public readonly code: ImageUploadErrorCode;

  constructor(message: string, code: ImageUploadErrorCode, cause?: unknown) {
    super(message, { cause });
    this.code = code;
    this.name = "ImageUploadError";

    Object.setPrototypeOf(this, new.target.prototype);
  }

  static is(error: unknown): error is ImageUploadError {
    return error instanceof ImageUploadError;
  }
}

type UploadResult = { url: string; key: string };

async function uploadImage(
  image: string,
  folder: string,
  visibility: "public" | "private",
  slug?: string
): Promise<UploadResult> {
  const result = await validateBase64Image(image);
  if (!result.ok) {
    throw new ImageUploadError(result.reason, "INVALID_IMAGE");
  }

  const key =
    typeof slug === "string" && slug.trim().length > 0
      ? storage.generateSlugKey(slug, result.type, folder)
      : storage.generateKey("", folder);

  try {
    const uploaded =
      visibility === "public"
        ? await storage.uploadPublic({
            key,
            body: result.buffer,
            contentType: result.type,
          })
        : await storage.uploadPrivate({
            key,
            body: result.buffer,
            contentType: result.type,
          });
    return { url: uploaded.url, key };
  } catch (error) {
    throw new ImageUploadError(
      "Failed to upload image",
      "IMAGE_UPLOAD_FAILED",
      error
    );
  }
}

type PublicFolder =
  | "service-categories"
  | "service-sub-categories"
  | "service-packages"
  | "banners"
  | "booking-images"
  | "avatars";

type PrivateFolder = "partner-documents";

async function rollbackUploadedImages(
  uploadedImages: UploadResult[],
  visibility: "public" | "private"
): Promise<void> {
  if (uploadedImages.length > 0) {
    await Promise.allSettled(
      uploadedImages.map(async ({ key }) => {
        await storage.delete(key, visibility);
      })
    );
  }
}

async function uploadWithRollback<T, F extends PublicFolder | PrivateFolder>(
  images: string[],
  folder: F,
  visibility: "public" | "private",
  uploadFn: (image: string, folder: F) => Promise<UploadResult>,
  callback: (uploadedImage: UploadResult[]) => Promise<T>
): Promise<T> {
  const uploadedImages: UploadResult[] = [];
  if (images.length > 0) {
    const settled = await Promise.allSettled(
      images.map(async (image) => await uploadFn(image, folder))
    );
    for (const result of settled) {
      if (result.status === "fulfilled") {
        uploadedImages.push(result.value);
      }
    }
    const firstFailure = settled.find((r) => r.status === "rejected");
    if (firstFailure) {
      await rollbackUploadedImages(uploadedImages, visibility);
      throw firstFailure.reason;
    }
  }
  try {
    return await callback(uploadedImages);
  } catch (error) {
    await rollbackUploadedImages(uploadedImages, visibility);
    throw error;
  }
}

export const imageUploader = {
  public: async (image: string, folder: PublicFolder, slug?: string) =>
    await uploadImage(image, folder, "public", slug),
  private: async (image: string, folder: PrivateFolder) =>
    await uploadImage(image, folder, "private"),

  publicWithRollback: async <T>(
    images: string[],
    folder: PublicFolder,
    callback: (uploadedImage: UploadResult[]) => Promise<T>,
    slug?: string
  ): Promise<T> =>
    await uploadWithRollback(
      images,
      folder,
      "public",
      async (image, targetFolder) =>
        await imageUploader.public(image, targetFolder, slug),
      callback
    ),

  privateWithRollback: async <T>(
    images: string[],
    folder: PrivateFolder,
    callback: (uploadedImage: UploadResult[]) => Promise<T>
  ): Promise<T> =>
    await uploadWithRollback(
      images,
      folder,
      "private",
      imageUploader.private,
      callback
    ),

  updatePublicWithRollback: async <T>(options: {
    image?: string | null;
    existingImage: string | null;
    folder: PublicFolder;
    slug?: string;
    callback: (resolvedImage: string | null | undefined) => Promise<T>;
  }): Promise<T> => {
    const { image, existingImage, folder, slug, callback } = options;

    if (image === undefined) {
      // oxlint-disable-next-line unicorn/no-useless-undefined
      return await callback(undefined);
    }

    if (image === null) {
      const result = await callback(null);
      if (existingImage !== null) {
        const oldKey = existingImage.replace(`${env.GARAGE_CDN_URL}/`, "");
        await storage.delete(oldKey, "public").catch((error: unknown) => {
          logger.error(`Failed to delete old image key ${oldKey}:`, error);
        });
      }
      return result;
    }

    const uploaded = await uploadImage(image, folder, "public", slug);

    try {
      const result = await callback(uploaded.url);
      if (existingImage !== null) {
        const oldKey = existingImage.replace(`${env.GARAGE_CDN_URL}/`, "");
        await storage.delete(oldKey, "public").catch((error: unknown) => {
          logger.error(`Failed to delete old image key ${oldKey}:`, error);
        });
      }
      return result;
    } catch (error) {
      await storage
        .delete(uploaded.key, "public")
        .catch((innerError: unknown) => {
          logger.error(
            `Failed to rollback uploaded image key ${uploaded.key}:`,
            innerError
          );
        });
      throw error;
    }
  },
};
