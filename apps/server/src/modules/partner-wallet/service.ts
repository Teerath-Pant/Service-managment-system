import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  bookings,
  partnerBankAccounts,
  partnerEarnings,
  partnerPayouts,
  partnerProfiles,
  serviceSubCategories,
} from "@repo/db/schema";
import { Decimal } from "@repo/decimal";
import type {
  AdminPayoutListInput,
  AdminPayoutOutput,
  PartnerEarningOutput,
  PartnerWalletSummaryOutput,
  PayoutOutput,
  WithdrawInput,
} from "@repo/schemas/partner-wallet";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import { PayoutStatus } from "@repo/shared/enums";
import { and, count, desc, eq, inArray, sql } from "drizzle-orm";

import { earningTotals } from "@/lib/earnings";
import { paginate } from "@/utils/pagination";

type Client = Pick<typeof db, "select">;

const money = (value: Decimal) => value.toFixed(2);

async function partnerOf(userId: string) {
  const partner = await db.query.partnerProfiles.findFirst({
    where: { userId },
  });
  if (!partner) {
    throw new DatabaseError("Partner profile not found", "NOT_FOUND", "partnerProfiles");
  }
  return partner;
}

async function bankAccountOf(client: Client, partnerId: string) {
  const [bank] = await client
    .select({ id: partnerBankAccounts.id })
    .from(partnerBankAccounts)
    .where(eq(partnerBankAccounts.partnerId, partnerId))
    .orderBy(desc(partnerBankAccounts.isPrimary))
    .limit(1);
  return bank ?? null;
}

// Released earnings (hold over) minus clawbacks and everything already paid or requested.
export async function partnerSummaryOf(
  client: Client,
  partnerId: string
): Promise<PartnerWalletSummaryOutput> {
  const { released, held, clawedBack } = await earningTotals(client, {
    by: partnerEarnings.partnerId,
    id: partnerId,
    amount: partnerEarnings.netAmount,
  });

  const payouts = await client
    .select({
      status: partnerPayouts.status,
      value: sql<string>`coalesce(sum(${partnerPayouts.amount}), 0)`,
    })
    .from(partnerPayouts)
    .where(eq(partnerPayouts.partnerId, partnerId))
    .groupBy(partnerPayouts.status);

  const sumOf = (...statuses: PayoutStatus[]) =>
    payouts
      .filter((p) => statuses.includes(p.status))
      .reduce((total, p) => total.plus(p.value), new Decimal(0));

  const withdrawn = sumOf(PayoutStatus.paid);
  const pending = sumOf(PayoutStatus.pending, PayoutStatus.processing);
  // Can go below zero after a refund that came after the hold.
  const available = released.minus(clawedBack).minus(withdrawn).minus(pending);

  return {
    availableBalance: money(available),
    totalEarned: money(released.plus(held)),
    totalWithdrawn: money(withdrawn),
    pendingWithdrawal: money(pending),
    heldBalance: money(held),
    hasBankAccount: (await bankAccountOf(client, partnerId)) !== null,
  };
}

export const PartnerWalletService = {
  summary: async (userId: string) => {
    const partner = await partnerOf(userId);
    return await partnerSummaryOf(db, partner.id);
  },

  earnings: async (
    input: OffsetPaginationParsed,
    userId: string
  ): Promise<OffsetPaginationResult<PartnerEarningOutput>> => {
    const partner = await partnerOf(userId);
    const where = eq(partnerEarnings.partnerId, partner.id);
    return await paginate({
      query: db
        .select({
          id: partnerEarnings.id,
          bookingId: partnerEarnings.bookingId,
          bookingNumber: bookings.bookingNumber,
          serviceName: serviceSubCategories.name,
          grossAmount: partnerEarnings.grossAmount,
          platformFee: partnerEarnings.platformFee,
          netAmount: partnerEarnings.netAmount,
          status: partnerEarnings.status,
          availableAt: partnerEarnings.availableAt,
          createdAt: partnerEarnings.createdAt,
        })
        .from(partnerEarnings)
        .innerJoin(bookings, eq(bookings.id, partnerEarnings.bookingId))
        .leftJoin(
          serviceSubCategories,
          eq(serviceSubCategories.id, bookings.serviceSubCategoryId)
        )
        .where(where)
        .orderBy(desc(partnerEarnings.createdAt)),
      countQuery: db.select({ value: count() }).from(partnerEarnings).where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
  },

  payouts: async (
    input: OffsetPaginationParsed,
    userId: string
  ): Promise<OffsetPaginationResult<PayoutOutput>> => {
    const partner = await partnerOf(userId);
    const where = eq(partnerPayouts.partnerId, partner.id);
    return await paginate({
      query: db
        .select({
          id: partnerPayouts.id,
          amount: partnerPayouts.amount,
          status: partnerPayouts.status,
          referenceId: partnerPayouts.referenceId,
          processedAt: partnerPayouts.processedAt,
          createdAt: partnerPayouts.createdAt,
        })
        .from(partnerPayouts)
        .where(where)
        .orderBy(desc(partnerPayouts.createdAt)),
      countQuery: db.select({ value: count() }).from(partnerPayouts).where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
  },

  withdraw: async (input: WithdrawInput, userId: string) => {
    const partner = await partnerOf(userId);

    return await db.transaction(async (tx) => {
      // One withdrawal at a time per partner, so the balance cannot be spent twice.
      await tx
        .select({ id: partnerProfiles.id })
        .from(partnerProfiles)
        .where(eq(partnerProfiles.id, partner.id))
        .for("update");

      if ((await bankAccountOf(tx, partner.id)) === null) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Add a bank account before withdrawing",
        });
      }

      const { availableBalance } = await partnerSummaryOf(tx, partner.id);
      const amount = new Decimal(input.amount);
      if (amount.greaterThan(availableBalance)) {
        throw new ORPCError("BAD_REQUEST", {
          message: new Decimal(availableBalance).lessThanOrEqualTo(0)
            ? "Nothing to withdraw yet. Earnings can be withdrawn after the hold period."
            : `You can withdraw up to ₹${availableBalance}`,
        });
      }

      const [payout] = await tx
        .insert(partnerPayouts)
        .values({
          partnerId: partner.id,
          franchiseId: partner.franchiseId,
          amount: money(amount),
          status: PayoutStatus.pending,
        })
        .returning();
      if (!payout) {
        throw new DatabaseError("Failed to request withdrawal", "INSERT_FAILED", "partnerPayouts");
      }
      return { payout, partnerName: partner.fullName };
    });
  },

  // ---- admin
  listForAdmin: async (
    input: AdminPayoutListInput
  ): Promise<OffsetPaginationResult<AdminPayoutOutput>> => {
    const where =
      input.status === undefined
        ? undefined
        : eq(partnerPayouts.status, input.status);

    const page = await paginate({
      query: db
        .select({
          id: partnerPayouts.id,
          amount: partnerPayouts.amount,
          status: partnerPayouts.status,
          referenceId: partnerPayouts.referenceId,
          processedAt: partnerPayouts.processedAt,
          createdAt: partnerPayouts.createdAt,
          partnerId: partnerPayouts.partnerId,
          partnerName: partnerProfiles.fullName,
          partnerPhone: partnerProfiles.phone,
        })
        .from(partnerPayouts)
        .innerJoin(partnerProfiles, eq(partnerProfiles.id, partnerPayouts.partnerId))
        .where(where)
        .orderBy(desc(partnerPayouts.createdAt)),
      countQuery: db.select({ value: count() }).from(partnerPayouts).where(where),
      page: input.page,
      pageSize: input.pageSize,
    });

    const partnerIds = [...new Set(page.items.map((p) => p.partnerId))];
    const banks =
      partnerIds.length === 0
        ? []
        : await db
            .select()
            .from(partnerBankAccounts)
            .where(inArray(partnerBankAccounts.partnerId, partnerIds))
            .orderBy(desc(partnerBankAccounts.isPrimary));
    const bankOf = new Map<string, (typeof banks)[number]>();
    for (const bank of banks) {
      if (!bankOf.has(bank.partnerId)) {
        bankOf.set(bank.partnerId, bank);
      }
    }

    return {
      ...page,
      items: page.items.map((p) => {
        const bank = bankOf.get(p.partnerId);
        return {
          ...p,
          bank: bank
            ? {
                accountHolderName: bank.accountHolderName,
                accountNumber: bank.accountNumber,
                ifscCode: bank.ifscCode,
                bankName: bank.bankName,
              }
            : null,
        };
      }),
    };
  },

  // Only a payout that is still open can be settled, and only once.
  settle: async (
    id: string,
    result: { status: "paid"; referenceId: string } | { status: "failed" }
  ) => {
    const [payout] = await db
      .update(partnerPayouts)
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
          eq(partnerPayouts.id, id),
          inArray(partnerPayouts.status, [
            PayoutStatus.pending,
            PayoutStatus.processing,
          ])
        )
      )
      .returning();
    if (!payout) {
      throw new ORPCError("BAD_REQUEST", {
        message: "This withdrawal is already settled or does not exist",
      });
    }
    const [owner] = await db
      .select({ userId: partnerProfiles.userId })
      .from(partnerProfiles)
      .where(eq(partnerProfiles.id, payout.partnerId));
    return { payout, partnerUserId: owner?.userId ?? null };
  },
};
