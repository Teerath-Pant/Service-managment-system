import { createFileRoute } from "@tanstack/react-router";
import SubCategoriesTable from "@/components/staff/subcategories-table";

export const Route = createFileRoute("/_panel/category/$id")({
  component: CategoryDetailPage,
});

function CategoryDetailPage() {
  const { id } = Route.useParams();
  return <SubCategoriesTable categoryId={id} />;
}
