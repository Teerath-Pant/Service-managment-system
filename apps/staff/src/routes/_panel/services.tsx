import { createFileRoute } from "@tanstack/react-router";
import ServicesTable from "@/components/staff/services-table";

export const Route = createFileRoute("/_panel/services")({
  component: ServicesPage,
});

function ServicesPage() {
  return <ServicesTable />;
}
