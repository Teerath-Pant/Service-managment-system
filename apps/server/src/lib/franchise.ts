import { ORPCError } from "@orpc/server";
import type { DbClient } from "@repo/db";
import { franchiseAreas, franchises } from "@repo/db/schema";
import { FranchiseStatus } from "@repo/shared/enums";
import { eq } from "drizzle-orm";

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
 * Resolves an active franchise for partner onboarding: by explicit ID, or by the
 * pincode of the area the partner works in. One of the two is required.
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
    try {
      return await resolveFranchiseForPostalCode(client, opts.postalCode);
    } catch (error) {
      if (error instanceof ORPCError) {
        throw new ORPCError("BAD_REQUEST", {
          message: `No franchise serves pincode ${opts.postalCode.trim()} yet, so partners cannot join there.`,
        });
      }
      throw error;
    }
  }

  // No silent default: a partner who joins the wrong franchise cannot be given jobs by the
  // right one. The sign-up asks for the pincode of the area the partner works in.
  throw new ORPCError("BAD_REQUEST", {
    message: "Enter the pincode of the area where you will work.",
  });
}
