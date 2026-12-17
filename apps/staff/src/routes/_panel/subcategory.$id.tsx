import { createFileRoute } from "@tanstack/react-router";
import { CatalogManagedNotice } from "@/components/staff/shared/catalog-managed-notice";

export const Route = createFileRoute("/_panel/subcategory/$id")({
  component: SubCategoryDetailPage,
});

function SubCategoryDetailPage() {
  return <CatalogManagedNotice section="Service Packages" />;
}
