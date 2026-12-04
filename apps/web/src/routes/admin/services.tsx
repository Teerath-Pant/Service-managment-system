import { createFileRoute } from "@tanstack/react-router";
import ServicesTable from "@/components/admin/services-table";

export const Route = createFileRoute("/admin/services")({
  component: () => (
    <div className="max-w-[1600px] mx-auto">
      <ServicesTable />
    </div>
  ),
});
