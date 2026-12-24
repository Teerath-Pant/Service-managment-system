// Seeds the service catalog AND uploads any local images placed inside
// `apps/server/seed-assets/{service-categories,service-sub-categories,service-packages}/`
// straight to the Garage public bucket (exact same storage & CDN URL flow as Admin UI).
//
// Usage (from repo root):
//   pnpm --filter server seed:catalog:images
//   pnpm --filter server seed:catalog:images -- --force   (re-upload even if key already exists in bucket)
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { db } from "@repo/db";
import { seedCatalog } from "@repo/db/catalog-seed";
import type { SeedImageFolder } from "@repo/db/catalog-seed";
import { env } from "@repo/env/server";

import { storage } from "@/lib/storage";

const ASSETS_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../seed-assets"
);

const SUPPORTED_EXTENSIONS = new Map<string, string>([
  [".webp", "image/webp"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
]);

const FORCE_REUPLOAD = process.argv.includes("--force");

type LocalFile = {
  fullPath: string;
  ext: string;
  contentType: string;
};

async function indexFolder(folder: SeedImageFolder): Promise<Map<string, LocalFile>> {
  const dir = path.join(ASSETS_ROOT, folder);
  const map = new Map<string, LocalFile>();

  let entries: string[];
  try {
    entries = await readdir(dir);
  } catch {
    return map;
  }

  for (const fileName of entries) {
    const ext = path.extname(fileName).toLowerCase();
    const contentType = SUPPORTED_EXTENSIONS.get(ext);
    if (contentType === undefined) {
      continue;
    }
    const baseName = path.basename(fileName, path.extname(fileName)).toLowerCase();
    if (!map.has(baseName)) {
      map.set(baseName, {
        fullPath: path.join(dir, fileName),
        ext,
        contentType,
      });
    }
  }

  return map;
}

async function main() {
  const folders: SeedImageFolder[] = [
    "service-categories",
    "service-sub-categories",
    "service-packages",
  ];

  const fileIndex = new Map<SeedImageFolder, Map<string, LocalFile>>();
  for (const folder of folders) {
    // oxlint-disable-next-line eslint/no-await-in-loop
    fileIndex.set(folder, await indexFolder(folder));
  }

  let uploaded = 0;
  let skippedUpload = 0;
  let missingLocal = 0;
  const urlCache = new Map<string, string>();

  const resolveImage = async (
    folder: SeedImageFolder,
    slug: string
  ): Promise<string | undefined> => {
    const lookupKey = `${folder}/${slug.toLowerCase()}`;
    const cached = urlCache.get(lookupKey);
    if (cached !== undefined) {
      return cached;
    }

    const file = fileIndex.get(folder)?.get(slug.toLowerCase());
    if (!file) {
      missingLocal += 1;
      return undefined;
    }

    // Deterministic key: re-runs won't create duplicate objects in Garage.
    const key = `${folder}/${slug.toLowerCase()}${file.ext}`;
    const exists = !FORCE_REUPLOAD && (await storage.exists(key, "public"));

    let url: string;
    if (exists) {
      url = `${env.GARAGE_CDN_URL}/${key}`;
      skippedUpload += 1;
    } else {
      const body = await readFile(file.fullPath);
      const res = await storage.uploadPublic({
        key,
        body,
        contentType: file.contentType,
      });
      url = res.url;
      uploaded += 1;
    }

    urlCache.set(lookupKey, url);
    return url;
  };

  console.log(`Scanning local images in: ${ASSETS_ROOT}`);
  const result = await seedCatalog(db, {
    resolveImage,
    updateExistingImages: true,
  });

  console.log(
    [
      "Catalog seed with images complete:",
      `  DB created: ${result.categories} categories, ${result.subCategories} sub-categories, ${result.packages} packages`,
      `  DB image URLs updated (existing rows): ${result.imagesUpdated}`,
      `  Garage uploaded: ${uploaded}, already existed: ${skippedUpload}`,
      `  No local file found (kept existing/default URL): ${missingLocal}`,
    ].join("\n")
  );
}

try {
  await main();
  process.exit(0);
} catch (error: unknown) {
  console.error("Seed failed:", error);
  process.exit(1);
}
