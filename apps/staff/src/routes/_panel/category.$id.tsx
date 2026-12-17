import { createFileRoute } from "@tanstack/react-router";
import { CatalogManagedNotice } from "@/components/staff/shared/catalog-managed-notice";

export const Route = createFileRoute("/_panel/category/$id")({
  component: CategoryDetailPage,
});

function CategoryDetailPage() {
  return <CatalogManagedNotice section="Service Sub-Categories" />;
}
