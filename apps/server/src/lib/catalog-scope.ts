import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import {
  serviceCategories,
  servicePackages,
  serviceSubCategories,
} from "@repo/db/schema";
import { Role } from "@repo/shared/enums";
import { eq, isNull, or } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";

import { browseFranchiseId } from "@/lib/franchise-services";
import { resolveOperatorFranchiseId } from "@/rpc/procedures";

/** Who writes the catalog: admin only (global catalog). */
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
  throw new ORPCError("FORBIDDEN", {
    message: "Only the admin can manage the global catalog.",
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

/** What a reader may see: everything (admin), or global + one franchise's enabled items. */
export type Viewer =
  | { all: true; filterEnabled: false }
  | { all: false; franchiseId: string | null; filterEnabled: boolean };

export async function viewerOf(
  user: { id: string; role?: string | null } | null | undefined,
  postalCode?: string
): Promise<Viewer> {
  if (user?.role === Role.admin) {
    return { all: true, filterEnabled: false };
  }
  if (user?.role === Role.franchise || user?.role === Role.staff) {
    const franchiseId = await resolveOperatorFranchiseId(user.id, user.role, []);
    return { all: false, franchiseId: franchiseId ?? null, filterEnabled: false };
  }
  if (user?.role === Role.partner) {
    const profile = await db.query.partnerProfiles.findFirst({
      where: { userId: user.id },
      columns: { franchiseId: true },
    });
    return {
      all: false,
      franchiseId: profile?.franchiseId ?? null,
      filterEnabled: true,
    };
  }
  return {
    all: false,
    franchiseId: (await browseFranchiseId(postalCode)) ?? null,
    filterEnabled: true,
  };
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
