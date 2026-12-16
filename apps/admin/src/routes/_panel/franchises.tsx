import { createFileRoute } from "@tanstack/react-router";
import FranchisesTable from "@/components/admin/franchises/franchises-table";

export const Route = createFileRoute("/_panel/franchises")({
  component: FranchisesPage,
});

function FranchisesPage() {
  return <FranchisesTable />;
}
