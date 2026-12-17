import { ORPCError } from "@orpc/server";
import type { DbClient } from "@repo/db";
import { franchiseAreas, franchises } from "@repo/db/schema";
import { FranchiseStatus } from "@repo/shared/enums";
import { asc, eq } from "drizzle-orm";

/**
 * Resolves the active franchise covering a customer or partner postal code.
 */
export async function resolveFranchiseForPostalCode(
  client: DbClient,
  postalCode: string
): Promise<string> {
  const code = postalCode.trim();
  const [row] = await client
    .select({
      franchiseId: franchises.id,
      status: franchises.status,
    })
    .from(franchiseAreas)
    .innerJoin(franchises, eq(franchises.id, franchiseAreas.franchiseId))
    .where(eq(franchiseAreas.postalCode, code))
    .limit(1);

  if (!row || row.status !== FranchiseStatus.active) {
    throw new ORPCError("BAD_REQUEST", {
      message: `Service is not available for postal code ${code}.`,
    });
  }

  return row.franchiseId;
}

/**
 * Resolves an active franchise for partner onboarding (by explicit ID, postal
 * code, or defaulting to the first active franchise until selection UI exists).
 */
export async function resolveFranchiseForPartner(
  client: DbClient,
  opts: { franchiseId?: string; postalCode?: string }
): Promise<string> {
  if (opts.franchiseId !== undefined) {
    const [franchise] = await client
      .select({ id: franchises.id, status: franchises.status })
      .from(franchises)
      .where(eq(franchises.id, opts.franchiseId))
      .limit(1);

    if (!franchise || franchise.status !== FranchiseStatus.active) {
      throw new ORPCError("BAD_REQUEST", {
        message: "Selected franchise is invalid or inactive.",
      });
    }
    return franchise.id;
  }

  if (opts.postalCode !== undefined) {
    return await resolveFranchiseForPostalCode(client, opts.postalCode);
  }

  const [fallback] = await client
    .select({ id: franchises.id })
    .from(franchises)
    .where(eq(franchises.status, FranchiseStatus.active))
    .orderBy(asc(franchises.createdAt))
    .limit(1);

  if (!fallback) {
    throw new ORPCError("BAD_REQUEST", {
      message: "No active franchise is available for partner registration.",
    });
  }

  return fallback.id;
}
