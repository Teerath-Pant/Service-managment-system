import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import {
  packageAddons,
  packageFeatures,
  serviceCategories,
  servicePackages,
  serviceSubCategories,
} from "@repo/db/schema";
import { Role } from "@repo/shared/enums";
import { eq, isNull, or } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";

import { browseFranchiseId, customerPostalCode } from "@/lib/franchise-services";
import { resolveOperatorFranchiseId } from "@/rpc/procedures";

/** Who writes the catalog: admin (global) or a franchise owner (own items only). */
export interface WriteScope {
  /** Undefined = admin: may change anything. */
  franchiseId?: string;
}

export async function writeScopeOf(user: {
  id: string;
  role?: string | null;
}): Promise<WriteScope> {
  if (user.role === Role.admin) {
    return {};
  }
  if (user.role === Role.franchise) {
    const franchiseId = await resolveOperatorFranchiseId(user.id, user.role, []);
    if (franchiseId !== undefined) {
      return { franchiseId };
    }
  }
  // Staff run banners / coupons, not the catalog.
  throw new ORPCError("FORBIDDEN", {
    message: "Only the admin or the franchise owner can manage the catalog.",
  });
}

type Table =
  | typeof serviceCategories
  | typeof serviceSubCategories
  | typeof servicePackages;

/** A franchise owner may only change what the franchise itself created. */
export async function assertEditable(table: Table, id: string, scope: WriteScope) {
  const [row] = await db
    .select({ franchiseId: table.franchiseId })
    .from(table)
    .where(eq(table.id, id))
    .limit(1);
  if (!row) {
    throw new ORPCError("NOT_FOUND", { message: "Not found" });
  }
  if (scope.franchiseId !== undefined && row.franchiseId !== scope.franchiseId) {
    throw new ORPCError("FORBIDDEN", {
      message: "This is a global service. Only the admin can change it.",
    });
  }
}

/** A franchise may build only on global items or its own (not another franchise's). */
export async function assertParentUsable(
  table: typeof serviceCategories | typeof serviceSubCategories,
  id: string,
  scope: WriteScope
) {
  const [row] = await db
    .select({ franchiseId: table.franchiseId })
    .from(table)
    .where(eq(table.id, id))
    .limit(1);
  if (!row) {
    throw new ORPCError("NOT_FOUND", { message: "Parent not found" });
  }
  if (
    scope.franchiseId !== undefined &&
    row.franchiseId !== null &&
    row.franchiseId !== scope.franchiseId
  ) {
    throw new ORPCError("FORBIDDEN", { message: "Parent belongs to another franchise." });
  }
}

/** What a reader may see: everything (admin), or global + one franchise's own. */
export type Viewer = { all: true } | { all: false; franchiseId: string | null };

export async function viewerOf(
  user: { id: string; role?: string | null } | null | undefined,
  postalCode?: string
): Promise<Viewer> {
  if (user?.role === Role.admin) {
    return { all: true };
  }
  if (user?.role === Role.franchise || user?.role === Role.staff) {
    const franchiseId = await resolveOperatorFranchiseId(user.id, user.role, []);
    return { all: false, franchiseId: franchiseId ?? null };
  }
  // An explicit postal code wins; else a signed-in customer's own address decides.
  const code = postalCode ?? (user ? await customerPostalCode(user.id) : undefined);
  return { all: false, franchiseId: (await browseFranchiseId(code)) ?? null };
}

/** Same rule as visibleTo, for rows already loaded. */
export const canSee = (franchiseId: string | null, viewer: Viewer) =>
  viewer.all ||
  franchiseId === null ||
  (viewer.franchiseId !== null && viewer.franchiseId === franchiseId);

export const visibleTo = (column: PgColumn, viewer: Viewer) => {
  if (viewer.all) {
    return undefined;
  }
  return viewer.franchiseId === null
    ? isNull(column)
    : or(isNull(column), eq(column, viewer.franchiseId));
};

/**
 * Features and add-ons belong to a package: change them only where the package
 * itself is editable (own package for a franchise, any for the admin).
 */
export async function assertPackageEditableFor(
  user: { id: string; role?: string | null },
  packageId: string
) {
  await assertEditable(servicePackages, packageId, await writeScopeOf(user));
}

/** Same, starting from a feature / add-on row id. */
export async function packageIdOf(
  table: typeof packageFeatures | typeof packageAddons,
  id: string
): Promise<string> {
  const [row] = await db
    .select({ packageId: table.packageId })
    .from(table)
    .where(eq(table.id, id))
    .limit(1);
  if (!row) {
    throw new ORPCError("NOT_FOUND", { message: "Not found" });
  }
  return row.packageId;
}
