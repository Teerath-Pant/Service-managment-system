import { createFileRoute } from "@tanstack/react-router";
import { EarningsView } from "@/components/earnings/earnings-view";

export const Route = createFileRoute("/_panel/earnings")({
  component: EarningsView,
});
