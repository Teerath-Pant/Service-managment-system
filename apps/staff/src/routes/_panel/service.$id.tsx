import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ChevronRight,
  Clock,
  IndianRupee,
  Loader2,
  Package,
  Percent,
} from "lucide-react";
import PackageAddonsSection from "@/components/staff/package-addons-section";
import PackageFeaturesSection from "@/components/staff/package-features-section";
import { PageHeader } from "@/components/staff/shared/page-header";
import { StatCard } from "@/components/staff/shared/stat-card";

export const Route = createFileRoute("/_panel/service/$id")({
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  const { id } = Route.useParams();

  const packageQuery = useQuery(
    rpc.services.packages.get.queryOptions({ input: { id } }),
  );
  const pkg = packageQuery.data;

  if (packageQuery.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white py-20 text-slate-400">
        <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
        <span className="text-xs font-medium">Loading service details...</span>
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center">
        <p className="text-sm font-semibold text-slate-600">
          Service package not found.
        </p>
        <Link
          to="/services"
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#ff8c00] hover:underline"
        >
          <ArrowLeft size={14} /> Back to All Services
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={pkg.name}
        description={
          pkg.description ??
          "Manage included features, pricing tiers, and optional customer add-ons."
        }
        icon={Package}
        breadcrumb={
          <>
            <Link to="/services" className="hover:text-[#ff8c00]">
              Services
            </Link>
            <ChevronRight size={13} />
            <Link
              to="/subcategory/$id"
              params={{ id: pkg.subcategoryId }}
              className="hover:text-[#ff8c00]"
            >
              Sub-category
            </Link>
            <ChevronRight size={13} />
            <span className="text-slate-600">{pkg.name}</span>
          </>
        }
        badge={
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              pkg.isActive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {pkg.isActive ? "Active" : "Inactive"}
          </span>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Offer Price"
          value={`₹${Number(pkg.discountPrice ?? pkg.basePrice).toLocaleString("en-IN")}`}
          badge={
            pkg.discountPrice
              ? `MRP ₹${Number(pkg.basePrice).toLocaleString("en-IN")}`
              : "Standard Rate"
          }
          icon={IndianRupee}
          tone="orange"
          featured
        />
        <StatCard
          label="Duration"
          value={`${pkg.durationMinutes} min`}
          badge="Service Time"
          icon={Clock}
          tone="blue"
        />
        <StatCard
          label="Tax Rate"
          value={`${pkg.taxPercentage}%`}
          badge="GST Included"
          icon={Percent}
          tone="emerald"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PackageFeaturesSection packageId={pkg.id} />
        <PackageAddonsSection packageId={pkg.id} />
      </div>
    </div>
  );
}
