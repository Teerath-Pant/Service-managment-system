import { BookingStatus } from "@repo/shared/enums";
import z, { uuid } from "zod";

export const bookingStatusHistoryOutputSchema = z.object({
  id: uuid(),
  bookingId: z.uuid(),
  oldStatus: z.enum(BookingStatus.values).nullable(),
  newStatus: z.enum(BookingStatus.values),
  changedBy: z.uuid().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type BookingStatusHistoryOutput = z.output<
  typeof bookingStatusHistoryOutputSchema
>;
