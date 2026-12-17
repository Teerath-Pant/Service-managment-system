import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  bookings,
  franchisePayouts,
  franchises,
  partnerEarnings,
  partnerProfiles,
  users,
} from "@repo/db/schema";
import { Decimal } from "@repo/decimal";
import type {
  AdminPayoutOutput,
  PayoutOutput,
  WithdrawInput,
} from "@repo/schemas/partner-wallet";
import type {
  FranchiseTransactionOutput,
  FranchiseWalletSummaryOutput,
} from "@repo/schemas/franchise-wallet";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import { EarningsStatus, PayoutStatus } from "@repo/shared/enums";
import { and, count, desc, eq, ilike, inArray, ne, or, sql } from "drizzle-orm";

import { earningTotals } from "@/lib/earnings";
import { paginate } from "@/utils/pagination";

type Client = Pick<typeof db, "select">;
const money = (value: Decimal) => value.toFixed(2);

export async function franchiseSummaryOf(
  client: Client,
  franchiseId: string
): Promise<FranchiseWalletSummaryOutput> {
  const { released, held, clawedBack } = await earningTotals(client, {
    by: partnerEarnings.franchiseId,
    id: franchiseId,
    amount: partnerEarnings.franchiseFee,
  });

  const payouts = await client
    .select({
      status: franchisePayouts.status,
      value: sql<string>`coalesce(sum(${franchisePayouts.amount}), 0)`,
    })
    .from(franchisePayouts)
    .where(eq(franchisePayouts.franchiseId, franchiseId))
    .groupBy(franchisePayouts.status);
  const sumOf = (...statuses: PayoutStatus[]) =>
    payouts
      .filter((p) => statuses.includes(p.status))
      .reduce((total, p) => total.plus(p.value), new Decimal(0));
  const withdrawn = sumOf(PayoutStatus.paid);
  const pending = sumOf(PayoutStatus.pending, PayoutStatus.processing);

  const [totals] = await client
    .select({
      gross: sql<string>`coalesce(sum(${partnerEarnings.grossAmount}), 0)`,
      partner: sql<string>`coalesce(sum(${partnerEarnings.netAmount}), 0)`,
      royalty: sql<string>`coalesce(sum(${partnerEarnings.platformFee}), 0)`,
    })
    .from(partnerEarnings)
    .where(
      and(
        eq(partnerEarnings.franchiseId, franchiseId),
        ne(partnerEarnings.status, EarningsStatus.reversed)
      )
    );

  const [franchise] = await client
    .select({ bank: franchises.payoutBank })
    .from(franchises)
    .where(eq(franchises.id, franchiseId));

  return {
    availableBalance: money(
      released.minus(clawedBack).minus(withdrawn).minus(pending)
    ),
    heldBalance: money(held),
    totalEarned: money(released.plus(held)),
    totalWithdrawn: money(withdrawn),
    pendingWithdrawal: money(pending),
    grossRevenue: money(new Decimal(totals?.gross ?? 0)),
    partnerShareTotal: money(new Decimal(totals?.partner ?? 0)),
    royaltyTotal: money(new Decimal(totals?.royalty ?? 0)),
    hasBankAccount: franchise?.bank != null,
  };
}

export const FranchiseWalletService = {
  summary: async (franchiseId: string) => await franchiseSummaryOf(db, franchiseId),

  transactions: async (
    franchiseId: string,
    input: OffsetPaginationParsed & { search?: string }
  ): Promise<OffsetPaginationResult<FranchiseTransactionOutput>> => {
    const search =
      input.search === undefined || input.search === ""
        ? undefined
        : or(
            ilike(bookings.bookingNumber, `%${input.search}%`),
            ilike(users.name, `%${input.search}%`)
          );
    const where = and(eq(partnerEarnings.franchiseId, franchiseId), search);
    return await paginate({
      query: db
        .select({
          id: partnerEarnings.id,
          bookingNumber: bookings.bookingNumber,
          customerName: users.name,
          partnerName: partnerProfiles.fullName,
          grossAmount: partnerEarnings.grossAmount,
          partnerShare: partnerEarnings.netAmount,
          royalty: partnerEarnings.platformFee,
          franchiseEarning: partnerEarnings.franchiseFee,
          status: partnerEarnings.status,
          availableAt: partnerEarnings.availableAt,
          createdAt: partnerEarnings.createdAt,
        })
        .from(partnerEarnings)
        .innerJoin(bookings, eq(bookings.id, partnerEarnings.bookingId))
        .innerJoin(users, eq(users.id, bookings.customerId))
        .leftJoin(partnerProfiles, eq(partnerProfiles.id, partnerEarnings.partnerId))
        .where(where)
        .orderBy(desc(partnerEarnings.createdAt)),
      countQuery: db
        .select({ value: count() })
        .from(partnerEarnings)
        .innerJoin(bookings, eq(bookings.id, partnerEarnings.bookingId))
        .innerJoin(users, eq(users.id, bookings.customerId))
        .where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
  },

  payouts: async (
    franchiseId: string,
    input: OffsetPaginationParsed
  ): Promise<OffsetPaginationResult<PayoutOutput>> => {
    const where = eq(franchisePayouts.franchiseId, franchiseId);
    return await paginate({
      query: db
        .select({
          id: franchisePayouts.id,
          amount: franchisePayouts.amount,
          status: franchisePayouts.status,
          referenceId: franchisePayouts.referenceId,
          processedAt: franchisePayouts.processedAt,
          createdAt: franchisePayouts.createdAt,
        })
        .from(franchisePayouts)
        .where(where)
        .orderBy(desc(franchisePayouts.createdAt)),
      countQuery: db.select({ value: count() }).from(franchisePayouts).where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
  },

  setBank: async (
    franchiseId: string,
    bank: NonNullable<typeof franchises.$inferSelect.payoutBank>
  ) => {
    await db.update(franchises).set({ payoutBank: bank }).where(eq(franchises.id, franchiseId));
    return { ok: true as const };
  },

  withdraw: async (franchiseId: string, input: WithdrawInput, userId: string) =>
    await db.transaction(async (tx) => {
      // One request at a time per franchise, so the balance cannot be spent twice.
      await tx
        .select({ id: franchises.id })
        .from(franchises)
        .where(eq(franchises.id, franchiseId))
        .for("update");

      const summary = await franchiseSummaryOf(tx, franchiseId);
      if (!summary.hasBankAccount) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Add a bank account before withdrawing",
        });
      }
      const amount = new Decimal(input.amount);
      if (amount.greaterThan(summary.availableBalance)) {
        throw new ORPCError("BAD_REQUEST", {
          message: new Decimal(summary.availableBalance).lessThanOrEqualTo(0)
            ? "Nothing to withdraw yet. Earnings can be withdrawn after the hold period."
            : `You can withdraw up to ₹${summary.availableBalance}`,
        });
      }
      const [payout] = await tx
        .insert(franchisePayouts)
        .values({
          franchiseId,
          amount: money(amount),
          status: PayoutStatus.pending,
          requestedBy: userId,
        })
        .returning();
      if (!payout) {
        throw new DatabaseError("Failed to request payout", "INSERT_FAILED", "franchisePayouts");
      }
      return payout;
    }),

  // ---- admin
  listForAdmin: async (input: {
    page: number;
    pageSize: number;
    status?: PayoutStatus;
  }): Promise<OffsetPaginationResult<AdminFranchisePayout>> => {
    const where =
      input.status === undefined
        ? undefined
        : eq(franchisePayouts.status, input.status);
    const page = await paginate({
      query: db
        .select({
          id: franchisePayouts.id,
          amount: franchisePayouts.amount,
          status: franchisePayouts.status,
          referenceId: franchisePayouts.referenceId,
          processedAt: franchisePayouts.processedAt,
          createdAt: franchisePayouts.createdAt,
          franchiseId: franchisePayouts.franchiseId,
          franchiseName: franchises.name,
          bank: franchises.payoutBank,
        })
        .from(franchisePayouts)
        .innerJoin(franchises, eq(franchises.id, franchisePayouts.franchiseId))
        .where(where)
        .orderBy(desc(franchisePayouts.createdAt)),
      countQuery: db.select({ value: count() }).from(franchisePayouts).where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
    return page;
  },

  settle: async (
    id: string,
    result: { status: "paid"; referenceId: string } | { status: "failed" }
  ) => {
    const [payout] = await db
      .update(franchisePayouts)
      .set(
        result.status === "paid"
          ? {
              status: PayoutStatus.paid,
              referenceId: result.referenceId,
              processedAt: new Date(),
            }
          : { status: PayoutStatus.failed, processedAt: new Date() }
      )
      .where(
        and(
          eq(franchisePayouts.id, id),
          inArray(franchisePayouts.status, [
            PayoutStatus.pending,
            PayoutStatus.processing,
          ])
        )
      )
      .returning();
    if (!payout) {
      throw new ORPCError("BAD_REQUEST", {
        message: "This payout is already settled or does not exist",
      });
    }
    return payout;
  },
};

export type AdminFranchisePayout = Omit<AdminPayoutOutput, "partnerId" | "partnerName" | "partnerPhone"> & {
  franchiseId: string;
  franchiseName: string;
};
