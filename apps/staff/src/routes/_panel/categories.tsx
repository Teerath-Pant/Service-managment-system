import { createFileRoute } from "@tanstack/react-router";
import { CatalogManagedNotice } from "@/components/staff/shared/catalog-managed-notice";

export const Route = createFileRoute("/_panel/categories")({
  component: CategoriesPage,
});

function CategoriesPage() {
  return <CatalogManagedNotice section="Service Categories" />;
}
