import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import {
  ChevronRight,
  Clock,
  IndianRupee,
  Loader2,
  Package,
  Percent,
} from "lucide-react";
import PackageFeaturesSection from "@/components/admin/package-features-section";
import PackageAddonsSection from "@/components/admin/package-addons-section";
import { PageHeader } from "@/components/admin/shared/page-header";
import { StatCard } from "@/components/admin/shared/stat-card";

export const Route = createFileRoute("/_panel/service/$id")({
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  const { id } = Route.useParams();
  const { data: pkg, isLoading } = useQuery(
    rpc.services.packages.get.queryOptions({ input: { id } }),
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-xs font-medium text-slate-400">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>Loading package details…</span>
      </div>
    );
  }
  if (!pkg) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">
        Package not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Package}
        title={pkg.name}
        description={pkg.description ?? undefined}
        breadcrumb={
          <>
            <Link to="/services" className="hover:text-[#2B49F8]">
              All Services
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              to="/subcategory/$id"
              params={{ id: pkg.subcategoryId }}
              className="hover:text-[#2B49F8]"
            >
              Packages
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-slate-700">{pkg.name}</span>
          </>
        }
        badge={
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
              pkg.isActive
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-slate-100 text-slate-500"
            }`}
          >
            {pkg.isActive ? "Active" : "Inactive"}
          </span>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Selling Price"
          value={`₹${pkg.discountPrice ?? pkg.basePrice}`}
          note={
            pkg.discountPrice === null
              ? "Standard base rate"
              : `Base price ₹${pkg.basePrice}`
          }
          badge={pkg.discountPrice === null ? "Base" : "Discounted"}
          icon={IndianRupee}
          tone="orange"
        />
        <StatCard
          label="Duration"
          value={`${pkg.durationMinutes} mins`}
          note="Estimated service time"
          badge="Schedule"
          icon={Clock}
          tone="blue"
        />
        <StatCard
          label="GST (included in price)"
          value={`${pkg.taxPercentage}%`}
          note="Applied at checkout"
          badge="GST / Tax"
          icon={Percent}
          tone="indigo"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PackageFeaturesSection packageId={id} />
        <PackageAddonsSection packageId={id} />
      </div>
    </div>
  );
}
