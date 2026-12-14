import { createFileRoute } from "@tanstack/react-router";
import PackagesTable from "@/components/admin/packages-table";

export const Route = createFileRoute("/_panel/subcategory/$id")({
  component: SubcategoryDetailPage,
});

function SubcategoryDetailPage() {
  const { id } = Route.useParams();
  return (
    <div className="max-w-[1600px] mx-auto">
      <PackagesTable subcategoryId={id} />
    </div>
  );
}
