import { randomUUID } from "node:crypto";

/**
 * The payment gateway the company account sits on. Money lands in OUR gateway
 * account first; partner and franchise shares are paid out from there later.
 *
 * Only the "test" provider exists today (no keys needed, always succeeds).
 * A real provider (Razorpay etc.) plugs in here: implement `charge` and
 * verify its webhook, the rest of the flow (payments row, earnings split,
 * hold, payouts) does not change.
 */
export interface GatewayCharge {
  gateway: string;
  transactionId: string;
  status: "success" | "failed";
}

export interface PaymentGateway {
  charge: (input: { bookingId: string; amount: string }) => Promise<GatewayCharge>;
}

export const testGateway: PaymentGateway = {
  charge: async () => ({
    gateway: "test",
    transactionId: `TEST-${randomUUID()}`,
    status: "success",
  }),
};

export const paymentGateway: PaymentGateway = testGateway;
