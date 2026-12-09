import { db } from "@repo/db";
import { bookings, walletTransactions, wallets } from "@repo/db/schema";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import type { WalletTransactionOutput } from "@repo/schemas/wallet";
import {
  WalletTransactionSource,
  WalletTransactionType,
} from "@repo/shared/enums";
import { and, count, desc, eq, sql } from "drizzle-orm";

import { paginate } from "@/utils/pagination";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

type Entry = {
  userId: string;
  /** Rupees, two decimals, e.g. "150.00". */
  amount: string;
  source: WalletTransactionSource;
  reason: string;
  bookingId?: string;
  createdBy?: string;
};

// Every wallet change goes through here, inside the caller's transaction, so
// the balance and its history can never disagree.
async function ensureWallet(tx: Tx, userId: string) {
  await tx.insert(wallets).values({ userId }).onConflictDoNothing();
}

async function record(
  tx: Tx,
  type: WalletTransactionType,
  entry: Entry,
  balanceAfter: string,
  walletId: string
) {
  await tx.insert(walletTransactions).values({
    walletId,
    userId: entry.userId,
    type,
    source: entry.source,
    amount: entry.amount,
    balanceAfter,
    bookingId: entry.bookingId ?? null,
    reason: entry.reason,
    createdBy: entry.createdBy ?? null,
  });
}

export const WalletService = {
  balance: async (userId: string) => {
    const [row] = await db
      .select({ balance: wallets.balance })
      .from(wallets)
      .where(eq(wallets.userId, userId))
      .limit(1);
    return { balance: row?.balance ?? "0.00" };
  },

  credit: async (tx: Tx, entry: Entry) => {
    await ensureWallet(tx, entry.userId);
    const [wallet] = await tx
      .update(wallets)
      .set({ balance: sql`${wallets.balance} + ${entry.amount}::numeric` })
      .where(eq(wallets.userId, entry.userId))
      .returning({ id: wallets.id, balance: wallets.balance });
    if (!wallet) {
      throw new Error("Wallet not found");
    }
    await record(tx, WalletTransactionType.credit, entry, wallet.balance, wallet.id);
  },

  /** Takes the money, or returns false when the balance is too low. */
  debit: async (tx: Tx, entry: Entry) => {
    await ensureWallet(tx, entry.userId);
    const [wallet] = await tx
      .update(wallets)
      .set({ balance: sql`${wallets.balance} - ${entry.amount}::numeric` })
      .where(
        and(
          eq(wallets.userId, entry.userId),
          sql`${wallets.balance} >= ${entry.amount}::numeric`
        )
      )
      .returning({ id: wallets.id, balance: wallets.balance });
    if (!wallet) {
      return false;
    }
    await record(tx, WalletTransactionType.debit, entry, wallet.balance, wallet.id);
    return true;
  },

  /**
   * Gives back what was paid from the wallet for this booking, once.
   * Returns the amount refunded, or null if nothing was due.
   */
  refundBooking: async (
    tx: Tx,
    booking: { id: string; customerId: string },
    reason: string,
    createdBy: string
  ) => {
    const [row] = await tx
      .select({
        due: sql<string>`coalesce(sum(case when ${walletTransactions.source} = 'booking_payment' then ${walletTransactions.amount} when ${walletTransactions.source} = 'refund' then -${walletTransactions.amount} else 0 end), 0)`,
      })
      .from(walletTransactions)
      .where(eq(walletTransactions.bookingId, booking.id));
    const due = row?.due ?? "0";
    if (Number(due) <= 0) {
      return null;
    }
    const amount = Number(due).toFixed(2);
    await WalletService.credit(tx, {
      userId: booking.customerId,
      amount,
      source: WalletTransactionSource.refund,
      reason,
      bookingId: booking.id,
      createdBy,
    });
    return amount;
  },

  history: async (
    input: OffsetPaginationParsed,
    userId: string
  ): Promise<OffsetPaginationResult<WalletTransactionOutput>> => {
    const where = eq(walletTransactions.userId, userId);
    return await paginate({
      query: db
        .select({
          id: walletTransactions.id,
          type: walletTransactions.type,
          source: walletTransactions.source,
          amount: walletTransactions.amount,
          balanceAfter: walletTransactions.balanceAfter,
          reason: walletTransactions.reason,
          bookingId: walletTransactions.bookingId,
          bookingNumber: bookings.bookingNumber,
          createdAt: walletTransactions.createdAt,
        })
        .from(walletTransactions)
        .leftJoin(bookings, eq(bookings.id, walletTransactions.bookingId))
        .where(where)
        .orderBy(desc(walletTransactions.createdAt)),
      countQuery: db
        .select({ value: count() })
        .from(walletTransactions)
        .where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
  },
};
