import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import BookingsTable from "@/components/admin/booking/bookings-table";

const bookingsSearchSchema = z.object({
  customerId: z.string().optional(),
  customerName: z.string().optional(),
});

export const Route = createFileRoute("/_panel/bookings")({
  validateSearch: bookingsSearchSchema,
  component: BookingsPage,
});

function BookingsPage() {
  const { customerId, customerName } = Route.useSearch();
  return <BookingsTable customerId={customerId} customerName={customerName} />;
}
