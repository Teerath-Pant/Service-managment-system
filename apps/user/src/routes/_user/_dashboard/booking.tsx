import { createFileRoute } from "@tanstack/react-router";
import BookingsList from "@/components/user/booking/bookings-list";

export const Route = createFileRoute("/_user/_dashboard/booking")({
  head: () => ({ meta: [{ title: "My Bookings | OdyNow" }] }),
  component: BookingsList,
});
