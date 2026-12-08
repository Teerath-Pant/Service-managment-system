import { createFileRoute } from "@tanstack/react-router";
import SubcategoriesTable from "@/components/admin/subcategories-table";

export const Route = createFileRoute("/_panel/category/$id")({
  component: CategoryDetailPage,
});

function CategoryDetailPage() {
  const { id } = Route.useParams();
  return (
    <div className="max-w-[1600px] mx-auto">
      <SubcategoriesTable categoryId={id} />
    </div>
  );
}
