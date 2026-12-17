import { oc } from "@orpc/contract";
import { payBookingSchema, paymentOutputSchema } from "@repo/schemas/payments";
import { z } from "zod";

export const paymentsContract = {
  // The customer pays a booking through the company's payment gateway.
  pay: oc.input(payBookingSchema).output(paymentOutputSchema),
  forBooking: oc.input(payBookingSchema).output(z.array(paymentOutputSchema)),
};
