import { createFileRoute } from "@tanstack/react-router";
import FranchisePayoutsSection from "@/components/admin/payouts/franchise-payouts-section";
import NegativeBalancesSection from "@/components/admin/payouts/negative-balances-section";
import PayoutsTable from "@/components/admin/payouts/payouts-table";

function PayoutsPage() {
  return (
    <>
      <PayoutsTable />
      <FranchisePayoutsSection />
      <NegativeBalancesSection />
    </>
  );
}

export const Route = createFileRoute("/_panel/payouts")({
  component: PayoutsPage,
});
