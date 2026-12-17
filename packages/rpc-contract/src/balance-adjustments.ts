import { oc } from "@orpc/contract";
import {
  adjustmentOutputSchema,
  negativeBalanceOutputSchema,
  settleNegativeBalanceSchema,
} from "@repo/schemas/balance-adjustments";
import { z } from "zod";

export const balanceAdjustmentsContract = {
  /** Partners and franchises whose balance is below zero. */
  negativeBalances: oc.output(z.array(negativeBalanceOutputSchema)),
  settle: oc.input(settleNegativeBalanceSchema).output(adjustmentOutputSchema),
  history: oc.output(z.array(adjustmentOutputSchema)),
};
