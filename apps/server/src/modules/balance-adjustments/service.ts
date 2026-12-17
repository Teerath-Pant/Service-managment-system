import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import {
  balanceAdjustments,
  franchises,
  partnerEarnings,
  partnerProfiles,
  users,
} from "@repo/db/schema";
import { Decimal } from "@repo/decimal";
import type {
  AdjustmentOutput,
  NegativeBalanceOutput,
  SettleNegativeBalanceInput,
} from "@repo/schemas/balance-adjustments";
import { desc, eq, inArray } from "drizzle-orm";

import { franchiseSummaryOf } from "../franchise-wallet/service";
import { partnerSummaryOf } from "../partner-wallet/service";

export const BalanceAdjustmentService = {
  /**
   * Only people with an after-payout refund can be below zero, so check just them
   * instead of every partner and franchise.
   */
  negativeBalances: async (): Promise<NegativeBalanceOutput[]> => {
    const clawed = await db
      .selectDistinct({
        partnerId: partnerEarnings.partnerId,
        franchiseId: partnerEarnings.franchiseId,
      })
      .from(partnerEarnings)
      .where(eq(partnerEarnings.reversedAfterRelease, true));

    const partnerIds = [...new Set(clawed.map((r) => r.partnerId))];
    const franchiseIds = [...new Set(clawed.map((r) => r.franchiseId))];
    const out: NegativeBalanceOutput[] = [];

    if (partnerIds.length > 0) {
      const names = await db
        .select({ id: partnerProfiles.id, name: users.name })
        .from(partnerProfiles)
        .innerJoin(users, eq(users.id, partnerProfiles.userId))
        .where(inArray(partnerProfiles.id, partnerIds));
      for (const { id, name } of names) {
        const { availableBalance } = await partnerSummaryOf(db, id);
        if (new Decimal(availableBalance).isNegative()) {
          out.push({ kind: "partner", id, name, balance: availableBalance });
        }
      }
    }
    if (franchiseIds.length > 0) {
      const names = await db
        .select({ id: franchises.id, name: franchises.name })
        .from(franchises)
        .where(inArray(franchises.id, franchiseIds));
      for (const { id, name } of names) {
        const { availableBalance } = await franchiseSummaryOf(db, id);
        if (new Decimal(availableBalance).isNegative()) {
          out.push({ kind: "franchise", id, name, balance: availableBalance });
        }
      }
    }
    return out;
  },

  settle: async (
    input: SettleNegativeBalanceInput,
    adminId: string
  ): Promise<AdjustmentOutput> =>
    await db.transaction(async (tx) => {
      const isPartner = input.partnerId !== undefined;
      // Lock the owner row so two admins cannot settle the same debt twice.
      const lockTable = isPartner ? partnerProfiles : franchises;
      const ownerId = (isPartner ? input.partnerId : input.franchiseId) as string;
      await tx
        .select({ id: lockTable.id })
        .from(lockTable)
        .where(eq(lockTable.id, ownerId))
        .for("update");

      const { availableBalance } = isPartner
        ? await partnerSummaryOf(tx, ownerId)
        : await franchiseSummaryOf(tx, ownerId);
      const owed = new Decimal(availableBalance).negated();
      if (!owed.greaterThan(0)) {
        throw new ORPCError("BAD_REQUEST", { message: "Nothing is owed." });
      }
      const amount = new Decimal(input.amount);
      if (!amount.greaterThan(0) || amount.greaterThan(owed)) {
        throw new ORPCError("BAD_REQUEST", {
          message: `Enter an amount between 0.01 and ${owed.toFixed(2)}.`,
        });
      }

      const [row] = await tx
        .insert(balanceAdjustments)
        .values({
          partnerId: input.partnerId ?? null,
          franchiseId: input.franchiseId ?? null,
          kind: input.kind,
          amount: amount.toFixed(2),
          note: input.note ?? null,
          createdBy: adminId,
        })
        .returning();
      if (!row) {
        throw new ORPCError("INTERNAL_SERVER_ERROR", { message: "Could not save." });
      }
      return await toOutput(row.id, tx);
    }),

  history: async (): Promise<AdjustmentOutput[]> => {
    const rows = await db
      .select({ id: balanceAdjustments.id })
      .from(balanceAdjustments)
      .orderBy(desc(balanceAdjustments.createdAt))
      .limit(50);
    return await Promise.all(rows.map((r) => toOutput(r.id, db)));
  },
};

async function toOutput(
  id: string,
  client: Pick<typeof db, "select">
): Promise<AdjustmentOutput> {
  const [row] = await client
    .select({
      id: balanceAdjustments.id,
      kind: balanceAdjustments.kind,
      amount: balanceAdjustments.amount,
      note: balanceAdjustments.note,
      createdAt: balanceAdjustments.createdAt,
      partnerId: balanceAdjustments.partnerId,
      franchiseName: franchises.name,
      partnerName: users.name,
    })
    .from(balanceAdjustments)
    .leftJoin(franchises, eq(franchises.id, balanceAdjustments.franchiseId))
    .leftJoin(partnerProfiles, eq(partnerProfiles.id, balanceAdjustments.partnerId))
    .leftJoin(users, eq(users.id, partnerProfiles.userId))
    .where(eq(balanceAdjustments.id, id));
  if (!row) {
    throw new ORPCError("NOT_FOUND", { message: "Not found" });
  }
  return {
    id: row.id,
    kind: row.kind as "recovery" | "write_off",
    amount: row.amount,
    note: row.note,
    name: row.partnerName ?? row.franchiseName ?? "",
    ownerKind: row.partnerId === null ? "franchise" : "partner",
    createdAt: row.createdAt,
  };
}
