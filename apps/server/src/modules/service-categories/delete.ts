// Deleting catalog entries. Packages cascade from their sub-category, and
// sub-categories from their category (see the schema). A booking keeps a
// restrict link to the packages and sub-category it used, so anything a
// booking used is kept: the admin turns it inactive instead.
import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  bookingItems,
  bookings,
  partnerServices,
  serviceCategories,
  servicePackages,
  serviceSubCategories,
} from "@repo/db/schema";
import { eq, inArray, or } from "drizzle-orm";

import { assertEditable } from "@/lib/catalog-scope";
import type { WriteScope } from "@/lib/catalog-scope";

/** Package ids of these sub-categories; throws if any booking used them. */
const packagesIfUnused = async (subCategoryIds: string[], what: string) => {
  if (subCategoryIds.length === 0) {
    return [];
  }

  const packages = await db
    .select({ id: servicePackages.id })
    .from(servicePackages)
    .where(inArray(servicePackages.subcategoryId, subCategoryIds));
  const packageIds = packages.map((p) => p.id);

  const usedBySubCategory = inArray(
    bookings.serviceSubCategoryId,
    subCategoryIds
  );
  const [used] = await db
    .select({ id: bookings.id })
    .from(bookings)
    .leftJoin(bookingItems, eq(bookingItems.bookingId, bookings.id))
    .where(
      packageIds.length > 0
        ? or(usedBySubCategory, inArray(bookingItems.packageId, packageIds))
        : usedBySubCategory
    )
    .limit(1);

  if (used) {
    throw new ORPCError("CONFLICT", {
      message: `This ${what} has bookings, so it can't be deleted. Turn it inactive instead.`,
    });
  }

  return packageIds;
};

export const deleteSubCategory = async (id: string, scope: WriteScope = {}) => {
  await assertEditable(serviceSubCategories, id, scope);
  const sub = await db.query.serviceSubCategories.findFirst({
    where: { id },
    columns: { id: true },
  });
  if (!sub) {
    throw new DatabaseError(
      "Sub-category not found",
      "NOT_FOUND",
      "serviceSubCategories"
    );
  }

  const packageIds = await packagesIfUnused([sub.id], "sub-category");

  await db.transaction(async (tx) => {
    // Partners' "I offer this" listings go with the packages.
    if (packageIds.length > 0) {
      await tx
        .delete(partnerServices)
        .where(inArray(partnerServices.packageId, packageIds));
    }
    await tx
      .delete(serviceSubCategories)
      .where(eq(serviceSubCategories.id, sub.id));
  });

  return { ok: true as const };
};

export const deleteCategory = async (id: string, scope: WriteScope = {}) => {
  await assertEditable(serviceCategories, id, scope);
  const category = await db.query.serviceCategories.findFirst({
    where: { id },
    columns: { id: true },
  });
  if (!category) {
    throw new DatabaseError(
      "Category not found",
      "NOT_FOUND",
      "serviceCategories"
    );
  }

  const subs = await db
    .select({ id: serviceSubCategories.id })
    .from(serviceSubCategories)
    .where(eq(serviceSubCategories.categoryId, category.id));
  const packageIds = await packagesIfUnused(
    subs.map((s) => s.id),
    "category"
  );

  await db.transaction(async (tx) => {
    if (packageIds.length > 0) {
      await tx
        .delete(partnerServices)
        .where(inArray(partnerServices.packageId, packageIds));
    }
    // Its sub-categories and their packages cascade.
    await tx
      .delete(serviceCategories)
      .where(eq(serviceCategories.id, category.id));
  });

  return { ok: true as const };
};
