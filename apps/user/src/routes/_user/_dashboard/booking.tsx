import { createFileRoute } from "@tanstack/react-router";
import BookingsList from "@/components/user/booking/bookings-list";

export const Route = createFileRoute("/_user/_dashboard/booking")({
  component: BookingsList,
});
