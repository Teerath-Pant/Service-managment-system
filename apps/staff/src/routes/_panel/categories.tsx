import { createFileRoute } from "@tanstack/react-router";
import CategoriesTable from "@/components/staff/categories-table";

export const Route = createFileRoute("/_panel/categories")({
  component: CategoriesPage,
});

function CategoriesPage() {
  return <CategoriesTable />;
}
