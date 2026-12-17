import { createFileRoute } from "@tanstack/react-router";
import FranchisePayoutsSection from "@/components/admin/payouts/franchise-payouts-section";
import PayoutsTable from "@/components/admin/payouts/payouts-table";

function PayoutsPage() {
  return (
    <>
      <PayoutsTable />
      <FranchisePayoutsSection />
    </>
  );
}

export const Route = createFileRoute("/_panel/payouts")({
  component: PayoutsPage,
});
