import {
  WalletTransactionSource,
  WalletTransactionType,
} from "@repo/shared/enums";
import { z } from "zod";

export const walletBalanceOutputSchema = z.object({ balance: z.string() });

export const walletTransactionOutputSchema = z.object({
  id: z.uuid(),
  type: z.enum(WalletTransactionType.values),
  source: z.enum(WalletTransactionSource.values),
  amount: z.string(),
  balanceAfter: z.string(),
  reason: z.string(),
  bookingId: z.uuid().nullable(),
  bookingNumber: z.string().nullable(),
  createdAt: z.date(),
});

export type WalletTransactionOutput = z.output<
  typeof walletTransactionOutputSchema
>;
