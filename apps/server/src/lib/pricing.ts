import type { DbClient } from "@repo/db";
import { franchiseServices } from "@repo/db/schema";
import { and, eq, inArray } from "drizzle-orm";

interface Priced {
  id: string;
  basePrice: string;
  discountPrice: string | null;
}

/**
 * The franchise's own price wins; the global package price is the fallback.
 * An override with no discount means no discount (not the global one).
 */
export function withFranchisePrice<T extends Priced>(
  pkg: T,
  override: { base: string | null; discount: string | null } | undefined
): T {
  if (override?.base == null) {
    return pkg;
  }
  return { ...pkg, basePrice: override.base, discountPrice: override.discount };
}

export async function franchisePriceOverrides(
  client: Pick<DbClient, "select">,
  franchiseId: string,
  packageIds: string[]
) {
  if (packageIds.length === 0) {
    return new Map<string, { base: string | null; discount: string | null }>();
  }
  const rows = await client
    .select({
      packageId: franchiseServices.packageId,
      base: franchiseServices.priceOverrideBase,
      discount: franchiseServices.priceOverrideDiscount,
    })
    .from(franchiseServices)
    .where(
      and(
        eq(franchiseServices.franchiseId, franchiseId),
        inArray(franchiseServices.packageId, packageIds)
      )
    );
  return new Map(rows.map((r) => [r.packageId, { base: r.base, discount: r.discount }]));
}
