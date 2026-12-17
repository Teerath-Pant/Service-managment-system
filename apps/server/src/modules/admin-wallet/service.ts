import { db } from "@repo/db";
import {
  bookings,
  partnerEarnings,
  partnerPayouts,
  payments,
  users,
  wallets,
} from "@repo/db/schema";
import { Decimal } from "@repo/decimal";
import type {
  AdminPaymentListInput,
  AdminPaymentOutput,
  AdminWalletSummaryOutput,
} from "@repo/schemas/admin-wallet";
import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import { EarningsStatus, PaymentStatus, PayoutStatus } from "@repo/shared/enums";
import { count, desc, eq, ne, sql } from "drizzle-orm";

import { paginate } from "@/utils/pagination";

const total = async (query: Promise<{ value: string }[]>) =>
  new Decimal((await query)[0]?.value ?? 0);

export const AdminWalletService = {
  summary: async (): Promise<AdminWalletSummaryOutput> => {
    const received = await total(
      db
        .select({ value: sql<string>`coalesce(sum(${payments.amount}), 0)` })
        .from(payments)
        .where(eq(payments.paymentStatus, PaymentStatus.success))
    );
    const [paymentCount] = await db
      .select({ value: count() })
      .from(payments)
      .where(eq(payments.paymentStatus, PaymentStatus.success));
    const paidOut = await total(
      db
        .select({ value: sql<string>`coalesce(sum(${partnerPayouts.amount}), 0)` })
        .from(partnerPayouts)
        .where(eq(partnerPayouts.status, PayoutStatus.paid))
    );
    const net = await total(
      db
        .select({ value: sql<string>`coalesce(sum(${partnerEarnings.netAmount}), 0)` })
        .from(partnerEarnings)
        .where(ne(partnerEarnings.status, EarningsStatus.reversed))
    );
    const commission = await total(
      db
        .select({ value: sql<string>`coalesce(sum(${partnerEarnings.platformFee}), 0)` })
        .from(partnerEarnings)
        .where(ne(partnerEarnings.status, EarningsStatus.reversed))
    );
    const customers = await total(
      db
        .select({ value: sql<string>`coalesce(sum(${wallets.balance}), 0)` })
        .from(wallets)
    );

    return {
      totalReceived: received.toFixed(2),
      paidToPartners: paidOut.toFixed(2),
      moneyInHand: received.minus(paidOut).toFixed(2),
      commissionEarned: commission.toFixed(2),
      owedToPartners: net.minus(paidOut).toFixed(2),
      owedToCustomers: customers.toFixed(2),
      paymentCount: paymentCount?.value ?? 0,
    };
  },

  payments: async (
    input: AdminPaymentListInput
  ): Promise<OffsetPaginationResult<AdminPaymentOutput>> => {
    const where =
      input.status === undefined
        ? undefined
        : eq(payments.paymentStatus, input.status);
    return await paginate({
      query: db
        .select({
          id: payments.id,
          bookingId: payments.bookingId,
          bookingNumber: bookings.bookingNumber,
          customerName: users.name,
          customerEmail: users.email,
          amount: payments.amount,
          currency: payments.currency,
          gateway: payments.gateway,
          gatewayTransactionId: payments.gatewayTransactionId,
          status: payments.paymentStatus,
          paidAt: payments.paidAt,
          createdAt: payments.createdAt,
        })
        .from(payments)
        .innerJoin(bookings, eq(bookings.id, payments.bookingId))
        .innerJoin(users, eq(users.id, payments.customerId))
        .where(where)
        .orderBy(desc(payments.createdAt)),
      countQuery: db.select({ value: count() }).from(payments).where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
  },
};

