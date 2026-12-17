import { createFileRoute } from "@tanstack/react-router";
import { CatalogView } from "@/components/catalog/catalog-view";

export const Route = createFileRoute("/_panel/catalog")({
  component: CatalogView,
});
