import { createFileRoute } from "@tanstack/react-router";
import MyTickets from "@/components/support/my-tickets";

export const Route = createFileRoute("/_user/support")({
  component: MyTickets,
});
