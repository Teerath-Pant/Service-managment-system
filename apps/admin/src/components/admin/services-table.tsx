import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import { ChevronRight, Layers, Loader2, Sparkles } from "lucide-react";
import Pagination from "@shared/components/pagination";
import { PageHeader } from "@/components/admin/shared/page-header";

const PAGE_SIZE = 10;

const ServicesTable = () => {
  const [page, setPage] = useState(1);
  const [featuredFilter, setFeaturedFilter] = useState<"all" | "featured">(
    "all",
  );
  const listQuery = rpc.services.packages.list.queryOptions({
    input: {
      page,
      pageSize: PAGE_SIZE,
      ...(featuredFilter === "featured" ? { isFeatured: true } : {}),
    },
  });
  const { data, isLoading } = useQuery(listQuery);

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Layers}
        title="All Services"
        description="Complete catalog of service packages across all categories and sub-categories."
        badge={
          data !== undefined && (
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
              {data.total} services
            </span>
          )
        }
        actions={
          <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
            <div className="flex shrink-0 gap-1 rounded-xl border border-slate-200/80 bg-white p-1">
              <button
                type="button"
                onClick={() => {
                  setFeaturedFilter("all");
                  setPage(1);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  featuredFilter === "all"
                    ? "bg-[#ff8c00] text-white"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => {
                  setFeaturedFilter("featured");
                  setPage(1);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  featuredFilter === "featured"
                    ? "bg-[#ff8c00] text-white"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Sparkles className="h-3 w-3" />
                <span>Featured</span>
              </button>
            </div>

            <Link
              to="/categories"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <span>Browse by Category</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-nowrap">
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Name
                </th>
                <th className="px-3.5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Price
                </th>
                <th className="px-3.5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Duration
                </th>
                <th className="px-3.5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  GST (incl.)
                </th>
                <th className="px-3.5 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Status
                </th>
                <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs font-medium text-slate-400"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2
                        size={20}
                        className="animate-spin stroke-2 text-slate-300"
                      />
                      <span>Loading services…</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && (!data || data.items.length === 0) && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-xs font-bold tracking-wide text-slate-400"
                  >
                    No services found.
                  </td>
                </tr>
              )}

              {!isLoading &&
                data?.items.map((pkg) => (
                  <tr
                    key={pkg.id}
                    className="transition-colors duration-150 hover:bg-slate-50/60"
                  >
                    <td className="px-4 py-3.5 font-bold text-slate-800">
                      <div className="flex items-center gap-2">
                        <span>{pkg.name}</span>
                        {pkg.isFeatured && (
                          <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                            <Sparkles className="h-2.5 w-2.5" />
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3.5 py-3.5">
                      <span className="font-bold text-slate-800 tabular-nums">
                        ₹{pkg.discountPrice ?? pkg.basePrice}
                      </span>
                      {pkg.discountPrice !== null && (
                        <span className="ml-1.5 text-xs font-medium text-slate-400 line-through">
                          ₹{pkg.basePrice}
                        </span>
                      )}
                    </td>
                    <td className="px-3.5 py-3.5 text-xs font-semibold text-slate-600">
                      {pkg.durationMinutes} mins
                    </td>
                    <td className="px-3.5 py-3.5 text-xs font-semibold text-slate-600">
                      {pkg.taxPercentage}%
                    </td>
                    <td className="px-3.5 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          pkg.isActive
                            ? "border-emerald-200/70 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-500"
                        }`}
                      >
                        {pkg.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        to="/service/$id"
                        params={{ id: pkg.id }}
                        className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] transition-colors hover:bg-orange-100"
                      >
                        <span>Manage</span>
                        <ChevronRight size={13} className="stroke-[2.5]" />
                      </Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-6 py-3">
          <Pagination
            page={data?.page ?? page}
            totalPages={data?.totalPages ?? 1}
            pageSize={PAGE_SIZE}
            totalItems={data?.total ?? 0}
            itemsCount={data?.items.length ?? 0}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  );
};

export default ServicesTable;
