import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import PackageFeaturesSection from "@/components/admin/package-features-section";
import PackageAddonsSection from "@/components/admin/package-addons-section";

export const Route = createFileRoute("/_panel/service/$id")({
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  const { id } = Route.useParams();
  const { data: pkg, isLoading } = useQuery(
    rpc.services.packages.get.queryOptions({ input: { id } }),
  );

  if (isLoading) {
    return <p className="p-6 text-xs text-slate-400">Loading...</p>;
  }
  if (!pkg) {
    return <p className="p-6 text-xs text-slate-400">Package not found</p>;
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <h1 className="text-xl font-bold text-slate-800">{pkg.name}</h1>
        <p className="text-sm text-slate-500 mt-1">{pkg.description}</p>
        <p className="text-sm font-semibold text-orange-600 mt-2">
          ₹{pkg.discountPrice ?? pkg.basePrice} • {pkg.durationMinutes} mins •
          Tax {pkg.taxPercentage}%
        </p>
      </div>

      <PackageFeaturesSection packageId={id} />
      <PackageAddonsSection packageId={id} />
    </div>
  );
}
