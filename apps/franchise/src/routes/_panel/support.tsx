import { createFileRoute } from "@tanstack/react-router";
import { FranchiseSupportView } from "@/components/support/support-view";

export const Route = createFileRoute("/_panel/support")({
  component: FranchiseSupportPage,
});

function FranchiseSupportPage() {
  return <FranchiseSupportView />;
}
