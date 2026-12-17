import { BookingStatus } from "@repo/shared/enums";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import BookingsTable from "@/components/staff/booking/bookings-table";

const bookingsSearchSchema = z.object({
  customerId: z.string().optional(),
  customerName: z.string().optional(),
  status: z.enum(["all", ...BookingStatus.values]).optional(),
});

export const Route = createFileRoute("/_panel/bookings")({
  validateSearch: bookingsSearchSchema,
  component: BookingsPage,
});

function BookingsPage() {
  const { customerId, customerName, status } = Route.useSearch();
  return (
    <BookingsTable
      customerId={customerId}
      customerName={customerName}
      initialStatus={status}
    />
  );
}
