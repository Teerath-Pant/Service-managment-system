import { createFileRoute } from "@tanstack/react-router";
import { CatalogManagedNotice } from "@/components/staff/shared/catalog-managed-notice";

export const Route = createFileRoute("/_panel/services")({
  component: ServicesPage,
});

function ServicesPage() {
  return <CatalogManagedNotice section="Services & Packages" />;
}
