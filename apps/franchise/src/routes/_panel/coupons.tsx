import { createFileRoute } from "@tanstack/react-router";
import { FranchiseCouponsView } from "@/components/coupons/coupons-view";

export const Route = createFileRoute("/_panel/coupons")({
  component: FranchiseCouponsPage,
});

function FranchiseCouponsPage() {
  return <FranchiseCouponsView />;
}
