import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { bookings, payments } from "@repo/db/schema";
import { BookingStatus, PaymentStatus } from "@repo/shared/enums";
import { and, desc, eq } from "drizzle-orm";

import { paymentGateway } from "@/lib/payment-gateway";

const output = (row: typeof payments.$inferSelect) => ({
  id: row.id,
  bookingId: row.bookingId,
  amount: row.amount,
  gateway: row.gateway,
  gatewayTransactionId: row.gatewayTransactionId,
  status: row.paymentStatus,
  paidAt: row.paidAt,
});

export const PaymentService = {
  pay: async (bookingId: string, customerId: string) =>
    await db.transaction(async (tx) => {
      const [booking] = await tx
        .select()
        .from(bookings)
        .where(and(eq(bookings.id, bookingId), eq(bookings.customerId, customerId)))
        .for("update");
      if (!booking) {
        throw new ORPCError("NOT_FOUND", { message: "Booking not found" });
      }
      if (
        booking.status === BookingStatus.cancelled ||
        booking.status === BookingStatus.refunded
      ) {
        throw new ORPCError("BAD_REQUEST", { message: "This booking is cancelled" });
      }
      const [already] = await tx
        .select({ id: payments.id })
        .from(payments)
        .where(
          and(
            eq(payments.bookingId, bookingId),
            eq(payments.paymentStatus, PaymentStatus.success)
          )
        )
        .limit(1);
      if (already) {
        throw new ORPCError("CONFLICT", { message: "This booking is already paid" });
      }

      const charge = await paymentGateway.charge({
        bookingId,
        amount: booking.totalAmount,
      });
      const [row] = await tx
        .insert(payments)
        .values({
          bookingId,
          customerId,
          amount: booking.totalAmount,
          gateway: charge.gateway,
          gatewayTransactionId: charge.transactionId,
          paymentStatus:
            charge.status === "success" ? PaymentStatus.success : PaymentStatus.failed,
          paidAt: charge.status === "success" ? new Date() : null,
        })
        .returning();
      if (!row) {
        throw new ORPCError("INTERNAL_SERVER_ERROR", { message: "Payment failed" });
      }
      return output(row);
    }),

  forBooking: async (bookingId: string, customerId: string) => {
    const rows = await db
      .select()
      .from(payments)
      .where(and(eq(payments.bookingId, bookingId), eq(payments.customerId, customerId)))
      .orderBy(desc(payments.createdAt));
    return rows.map(output);
  },
};
