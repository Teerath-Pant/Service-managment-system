import { createFileRoute } from "@tanstack/react-router";
import MyTickets from "@shared/components/support/my-tickets";

export const Route = createFileRoute("/_panel/support")({
  component: MyTickets,
});
