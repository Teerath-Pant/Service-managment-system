import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import type { DbClient } from "@repo/db";
import {
  addresses,
  franchiseServices,
  servicePackages,
  serviceSubCategories,
} from "@repo/db/schema";
import { FranchiseServiceStatus } from "@repo/shared/enums";
import { and, desc, eq, inArray, isNull, ne, notInArray, or } from "drizzle-orm";

import { resolveFranchiseForPostalCode } from "@/lib/franchise";

/**
 * Browse ke liye franchise. Pincode nahi diya, ya us pincode pe koi active
 * franchise nahi: undefined (catalog filter nahi hota, booking pe check hota hai).
 */
export async function browseFranchiseId(
  postalCode: string | undefined
): Promise<string | undefined> {
  if (postalCode === undefined || postalCode.trim() === "") {
    return undefined;
  }
  try {
    return await resolveFranchiseForPostalCode(db, postalCode);
  } catch (error) {
    if (error instanceof ORPCError) {
      return undefined;
    }
    throw error;
  }
}

/**
 * Where a signed-in customer is browsing from: the postal code of their default
 * address (else the newest one). Lets the server pick the franchise by itself,
 * so apps need not send a postal code with every catalog call.
 */
export async function customerPostalCode(userId: string): Promise<string | undefined> {
  const [row] = await db
    .select({ postalCode: addresses.postalCode })
    .from(addresses)
    .where(and(eq(addresses.userId, userId), isNull(addresses.deletedAt)))
    .orderBy(desc(addresses.isDefault), desc(addresses.createdAt))
    .limit(1);
  return row?.postalCode;
}

const disabledPackageIds = (franchiseId: string) =>
  db
    .select({ id: franchiseServices.packageId })
    .from(franchiseServices)
    .where(
      and(
        eq(franchiseServices.franchiseId, franchiseId),
        ne(franchiseServices.status, FranchiseServiceStatus.active)
      )
    );

export const disabledPackageIdSet = async (franchiseId: string) =>
  new Set((await disabledPackageIds(franchiseId)).map((row) => row.id));

/** What one franchise has switched off (or removed), as ids a list can leave out. */
export type HiddenCatalog = {
  /** Packages this franchise switched off. */
  packageIds: string[];
  /** Sub-categories and categories left with nothing to sell because of that. */
  subCategoryIds: string[];
  categoryIds: string[];
};

const NOTHING_HIDDEN: HiddenCatalog = {
  packageIds: [],
  subCategoryIds: [],
  categoryIds: [],
};

/**
 * What customers and partners of this franchise must not see: the packages it switched off,
 * and the sub-categories / categories that had services and now have none left to sell. One
 * that never had a service is left alone. A franchise that switched nothing off costs one
 * small query.
 */
export async function hiddenCatalogFor(
  franchiseId: string,
  client: DbClient = db
): Promise<HiddenCatalog> {
  const off = await client
    .select({
      id: servicePackages.id,
      subCategoryId: servicePackages.subcategoryId,
      categoryId: serviceSubCategories.categoryId,
    })
    .from(servicePackages)
    .innerJoin(
      serviceSubCategories,
      eq(serviceSubCategories.id, servicePackages.subcategoryId)
    )
    .innerJoin(
      franchiseServices,
      eq(franchiseServices.packageId, servicePackages.id)
    )
    .where(
      and(
        eq(franchiseServices.franchiseId, franchiseId),
        ne(franchiseServices.status, FranchiseServiceStatus.active),
        eq(servicePackages.isActive, true)
      )
    );
  if (off.length === 0) {
    return NOTHING_HIDDEN;
  }

  const offIds = off.map((row) => row.id);
  const subIds = [...new Set(off.map((row) => row.subCategoryId))];
  const catIds = [...new Set(off.map((row) => row.categoryId))];

  // Still on sale in those: active, global or this franchise's own, not switched off.
  const onSale = await client
    .select({
      subCategoryId: servicePackages.subcategoryId,
      categoryId: serviceSubCategories.categoryId,
    })
    .from(servicePackages)
    .innerJoin(
      serviceSubCategories,
      eq(serviceSubCategories.id, servicePackages.subcategoryId)
    )
    .where(
      and(
        eq(servicePackages.isActive, true),
        or(
          isNull(servicePackages.franchiseId),
          eq(servicePackages.franchiseId, franchiseId)
        ),
        notInArray(servicePackages.id, offIds),
        or(
          inArray(servicePackages.subcategoryId, subIds),
          inArray(serviceSubCategories.categoryId, catIds)
        )
      )
    );
  const liveSubs = new Set(onSale.map((row) => row.subCategoryId));
  const liveCats = new Set(onSale.map((row) => row.categoryId));

  return {
    packageIds: offIds,
    subCategoryIds: subIds.filter((id) => !liveSubs.has(id)),
    categoryIds: catIds.filter((id) => !liveCats.has(id)),
  };
}

/** Booking, request aur partner service add me: franchise ne ye package band kiya ho to error. */
export async function assertPackagesEnabled(
  client: DbClient,
  franchiseId: string,
  packageIds: string[]
) {
  if (packageIds.length === 0) {
    return;
  }
  const disabled = await client
    .select({ id: franchiseServices.packageId })
    .from(franchiseServices)
    .where(
      and(
        eq(franchiseServices.franchiseId, franchiseId),
        inArray(franchiseServices.packageId, packageIds),
        ne(franchiseServices.status, FranchiseServiceStatus.active)
      )
    );
  if (disabled.length > 0) {
    throw new ORPCError("BAD_REQUEST", {
      message: "One or more services are not offered in this area.",
    });
  }
}