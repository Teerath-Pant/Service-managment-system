import { z } from "zod";

export const adjustmentKindSchema = z.enum(["recovery", "write_off"]);

/** Someone whose balance went below zero after a refund that came after payout. */
export const negativeBalanceOutputSchema = z.object({
  kind: z.enum(["partner", "franchise"]),
  /** partner profile id or franchise id. */
  id: z.uuid(),
  name: z.string(),
  /** Negative: what they owe back. */
  balance: z.string(),
});

export const settleNegativeBalanceSchema = z
  .object({
    partnerId: z.uuid().optional(),
    franchiseId: z.uuid().optional(),
    kind: adjustmentKindSchema,
    /** Up to the amount owed. */
    amount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount"),
    note: z.string().trim().max(500).optional(),
  })
  .refine((v) => (v.partnerId === undefined) !== (v.franchiseId === undefined), {
    message: "Give either a partner or a franchise",
  });

export const adjustmentOutputSchema = z.object({
  id: z.uuid(),
  kind: adjustmentKindSchema,
  amount: z.string(),
  note: z.string().nullable(),
  name: z.string(),
  ownerKind: z.enum(["partner", "franchise"]),
  createdAt: z.date(),
});

export type NegativeBalanceOutput = z.infer<typeof negativeBalanceOutputSchema>;
export type SettleNegativeBalanceInput = z.infer<typeof settleNegativeBalanceSchema>;
export type AdjustmentOutput = z.infer<typeof adjustmentOutputSchema>;
