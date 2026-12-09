import { createFileRoute } from "@tanstack/react-router";
import PayoutsTable from "@/components/admin/payouts/payouts-table";

export const Route = createFileRoute("/_panel/payouts")({
  component: PayoutsTable,
});
