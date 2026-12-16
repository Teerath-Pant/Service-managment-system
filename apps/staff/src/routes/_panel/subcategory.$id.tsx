import { createFileRoute } from "@tanstack/react-router";
import PackagesTable from "@/components/staff/packages-table";

export const Route = createFileRoute("/_panel/subcategory/$id")({
  component: SubCategoryDetailPage,
});

function SubCategoryDetailPage() {
  const { id } = Route.useParams();
  return <PackagesTable subCategoryId={id} />;
}
