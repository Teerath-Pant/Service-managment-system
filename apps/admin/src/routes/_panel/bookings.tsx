import { createFileRoute } from "@tanstack/react-router";
import BookingsTable from "@/components/admin/booking/bookings-table";

export const Route = createFileRoute("/_panel/bookings")({
  component: BookingsTable,
});
