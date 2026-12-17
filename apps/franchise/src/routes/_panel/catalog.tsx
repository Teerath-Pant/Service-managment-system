import { createFileRoute } from "@tanstack/react-router";
import { FranchiseCatalogView } from "@/components/catalog/catalog-view";

export const Route = createFileRoute("/_panel/catalog")({
  component: FranchiseCatalogPage,
});

function FranchiseCatalogPage() {
  return <FranchiseCatalogView />;
}
