import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import type { DbClient } from "@repo/db";
import {
  addresses,
  franchiseServices,
  serviceCategories,
  servicePackages,
  serviceSubCategories,
} from "@repo/db/schema";
import { FranchiseServiceStatus } from "@repo/shared/enums";
import { and, desc, eq, inArray, isNull, ne, notInArray } from "drizzle-orm";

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

export const packageEnabledFor = (franchiseId: string) =>
  notInArray(servicePackages.id, disabledPackageIds(franchiseId));

export const subCategoryHasEnabledPackage = (franchiseId: string) =>
  inArray(
    serviceSubCategories.id,
    db
      .select({ id: servicePackages.subcategoryId })
      .from(servicePackages)
      .where(
        and(eq(servicePackages.isActive, true), packageEnabledFor(franchiseId))
      )
  );

export const categoryHasEnabledPackage = (franchiseId: string) =>
  inArray(
    serviceCategories.id,
    db
      .select({ id: serviceSubCategories.categoryId })
      .from(serviceSubCategories)
      .where(
        and(
          eq(serviceSubCategories.isActive, true),
          subCategoryHasEnabledPackage(franchiseId)
        )
      )
  );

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