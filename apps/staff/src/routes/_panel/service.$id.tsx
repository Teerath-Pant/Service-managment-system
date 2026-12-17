import { createFileRoute } from "@tanstack/react-router";
import { CatalogManagedNotice } from "@/components/staff/shared/catalog-managed-notice";

export const Route = createFileRoute("/_panel/service/$id")({
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  return <CatalogManagedNotice section="Service Package Details" />;
}
