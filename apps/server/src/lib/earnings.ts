import type { DbClient } from "@repo/db";
import {
  balanceAdjustments,
  franchises,
  partnerEarnings,
  platformSettings,
} from "@repo/db/schema";
import { Decimal } from "@repo/decimal";
import { EarningsStatus } from "@repo/shared/enums";
import { and, eq, sql } from "drizzle-orm";

/** Fallbacks used until an admin saves platform settings. */
export const DEFAULT_PARTNER_SHARE = "80";
export const DEFAULT_HOLD_DAYS = 7;

export interface EarningSplit {
  /** Partner's share: goes to the partner wallet. */
  partnerAmount: string;
  /** Our royalty: stays with us on the gateway. */
  platformRoyalty: string;
  /** Franchise net: what is left of the franchise earning after our royalty. */
  franchiseAmount: string;
}

const round = (value: Decimal) => value.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);

/**
 * gross -> partner share -> franchise earning -> our royalty -> franchise net.
 * The three parts always add up to the gross, to the paisa.
 */
export function splitEarning(input: {
  gross: string | Decimal;
  partnerSharePercentage: string | Decimal;
  royaltyPercentage: string | Decimal;
}): EarningSplit {
  const gross = new Decimal(input.gross);
  const share = new Decimal(input.partnerSharePercentage);
  const royaltyRate = new Decimal(input.royaltyPercentage);
  if (
    gross.isNegative() ||
    share.lessThan(0) ||
    share.greaterThan(100) ||
    royaltyRate.lessThan(0) ||
    royaltyRate.greaterThan(100)
  ) {
    throw new RangeError("Invalid amount or percentage for earning split");
  }

  const partnerAmount = round(gross.times(share).dividedBy(100));
  const franchiseEarning = gross.minus(partnerAmount);
  const platformRoyalty = round(franchiseEarning.times(royaltyRate).dividedBy(100));
  const franchiseAmount = franchiseEarning.minus(platformRoyalty);

  return {
    partnerAmount: partnerAmount.toFixed(2),
    platformRoyalty: platformRoyalty.toFixed(2),
    franchiseAmount: franchiseAmount.toFixed(2),
  };
}

export interface EarningRates {
  partnerSharePercentage: string;
  royaltyPercentage: string;
  holdDays: number;
}

/** Franchise-wise partner share first, then the platform-wide one. */
export async function resolveEarningRates(
  client: DbClient,
  franchiseId: string
): Promise<EarningRates> {
  const [franchise] = await client
    .select({
      partnerShare: franchises.partnerSharePercentage,
      royalty: franchises.commissionPercentage,
    })
    .from(franchises)
    .where(eq(franchises.id, franchiseId))
    .limit(1);
  const [settings] = await client
    .select({
      partnerShare: platformSettings.partnerSharePercentage,
      holdDays: platformSettings.holdDays,
    })
    .from(platformSettings)
    .limit(1);

  return {
    partnerSharePercentage:
      franchise?.partnerShare ?? settings?.partnerShare ?? DEFAULT_PARTNER_SHARE,
    royaltyPercentage: franchise?.royalty ?? "0",
    holdDays: settings?.holdDays ?? DEFAULT_HOLD_DAYS,
  };
}

/** Called when a job is completed: freezes the rates and holds the money. */
export async function recordEarning(
  tx: DbClient,
  input: {
    bookingId: string;
    partnerId: string;
    franchiseId: string;
    grossAmount: string;
    completedAt?: Date;
  }
) {
  const rates = await resolveEarningRates(tx, input.franchiseId);
  const split = splitEarning({
    gross: input.grossAmount,
    partnerSharePercentage: rates.partnerSharePercentage,
    royaltyPercentage: rates.royaltyPercentage,
  });
  const completedAt = input.completedAt ?? new Date();
  const availableAt = new Date(
    completedAt.getTime() + rates.holdDays * 24 * 60 * 60 * 1000
  );

  const [row] = await tx
    .insert(partnerEarnings)
    .values({
      partnerId: input.partnerId,
      bookingId: input.bookingId,
      franchiseId: input.franchiseId,
      grossAmount: new Decimal(input.grossAmount).toFixed(2),
      netAmount: split.partnerAmount,
      platformFee: split.platformRoyalty,
      franchiseFee: split.franchiseAmount,
      status: EarningsStatus.pending,
      availableAt,
    })
    .returning();
  return row;
}

/**
 * Refund / cancel of a completed job. Inside the hold the earning is simply
 * cancelled. After the hold it is marked as clawed back, so it is subtracted
 * from the partner's and the franchise's next earnings and payouts.
 */
export async function reverseEarning(tx: DbClient, bookingId: string) {
  const [earning] = await tx
    .select()
    .from(partnerEarnings)
    .where(eq(partnerEarnings.bookingId, bookingId))
    .limit(1);
  if (!earning || earning.status === EarningsStatus.reversed) {
    return null;
  }
  const released = earning.availableAt.getTime() <= Date.now();
  const [updated] = await tx
    .update(partnerEarnings)
    .set({
      status: EarningsStatus.reversed,
      reversedAt: new Date(),
      reversedAfterRelease: released,
    })
    .where(
      and(
        eq(partnerEarnings.id, earning.id),
        eq(partnerEarnings.status, earning.status)
      )
    )
    .returning();
  return updated ?? null;
}

type Column = typeof partnerEarnings.partnerId | typeof partnerEarnings.franchiseId;

/**
 * Balance rows of one partner or one franchise (split by amount column):
 * released (past the hold), still held, and clawed back.
 */
export async function earningTotals(
  client: Pick<DbClient, "select">,
  scope: { by: Column; id: string; amount: typeof partnerEarnings.netAmount | typeof partnerEarnings.franchiseFee }
) {
  const [row] = await client
    .select({
      // A job refunded after the hold still counts as released here; the clawback below takes it back.
      released: sql<string>`coalesce(sum(${scope.amount}) filter (where (${partnerEarnings.status} <> 'reversed' or ${partnerEarnings.reversedAfterRelease}) and ${partnerEarnings.availableAt} <= now()), 0)`,
      held: sql<string>`coalesce(sum(${scope.amount}) filter (where ${partnerEarnings.status} <> 'reversed' and ${partnerEarnings.availableAt} > now()), 0)`,
      clawedBack: sql<string>`coalesce(sum(${scope.amount}) filter (where ${partnerEarnings.reversedAfterRelease}), 0)`,
    })
    .from(partnerEarnings)
    .where(eq(scope.by, scope.id));
  // Recoveries and write-offs an admin recorded cancel the same amount of clawback.
  const [adj] = await client
    .select({ value: sql<string>`coalesce(sum(${balanceAdjustments.amount}), 0)` })
    .from(balanceAdjustments)
    .where(
      scope.by === partnerEarnings.partnerId
        ? eq(balanceAdjustments.partnerId, scope.id)
        : eq(balanceAdjustments.franchiseId, scope.id)
    );
  return {
    released: new Decimal(row?.released ?? 0),
    held: new Decimal(row?.held ?? 0),
    // Still owed back: clawed back minus what was recovered / written off.
    // Never below zero: an adjustment can cancel a debt, but not create credit.
    clawedBack: Decimal.max(
      new Decimal(row?.clawedBack ?? 0).minus(adj?.value ?? 0),
      0
    ),
  };
}
