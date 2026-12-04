import { createFileRoute } from "@tanstack/react-router";
import CategoriesTable from "@/components/admin/categories-table";


export const Route = createFileRoute("/admin/categories")({
  component: () => (
    <div className="max-w-[1600px] mx-auto">
      <CategoriesTable />
    </div>
  ),
});