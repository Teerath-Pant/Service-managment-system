import { createFileRoute } from "@tanstack/react-router";
import { BookingsView } from "@/components/bookings/bookings-view";

export const Route = createFileRoute("/_panel/bookings")({
  component: BookingsView,
});
