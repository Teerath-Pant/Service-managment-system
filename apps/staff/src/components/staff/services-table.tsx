import type { ServicePackageOutput } from "@repo/schemas/service-package";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ChevronRight,
  Clock,
  FolderOpen,
  ImageOff,
  Layers,
  Loader2,
  Star,
} from "lucide-react";
import { useState } from "react";
import { PageHeader } from "./shared/page-header";

export default function ServicesTable() {
  const [filterFeatured, setFilterFeatured] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery(
    rpc.services.packages.list.queryOptions({
      input: {
        page: 1,
        pageSize: 100,
        isFeatured: filterFeatured ? true : undefined,
      },
    }),
  );

  const services: ServicePackageOutput[] = data?.items ?? [];

  const toggleMutation = useMutation(
    rpc.services.packages.update.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.services.packages.key(),
        });
        setTogglingId(null);
      },
      onError: () => {
        setTogglingId(null);
      },
    }),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Services"
        description="Browse every service package across all categories or manage catalog taxonomy."
        icon={Layers}
        badge={
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
            {services.length} {services.length === 1 ? "service" : "services"}
          </span>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => {
                  setFilterFeatured(false);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  filterFeatured
                    ? "text-slate-500 hover:text-slate-800"
                    : "bg-[#ff8c00] text-white"
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilterFeatured(true);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  filterFeatured
                    ? "bg-[#ff8c00] text-white"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Star size={12} /> Featured
              </button>
            </div>
            <Link
              to="/categories"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-orange-200 hover:text-[#ff8c00]"
            >
              <FolderOpen size={14} /> Manage Categories
            </Link>
          </div>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-3.5">Service Package</th>
                <th className="px-6 py-3.5">Price</th>
                <th className="px-6 py-3.5">Duration</th>
                <th className="px-6 py-3.5">Tax</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
                    <span className="text-xs font-medium">
                      Loading services...
                    </span>
                  </td>
                </tr>
              )}
              {!isLoading && services.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-sm font-medium text-slate-400"
                  >
                    {filterFeatured
                      ? "No featured services yet."
                      : "No service packages found."}
                  </td>
                </tr>
              )}
              {!isLoading &&
                services.map((service) => (
                  <tr
                    key={service.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        {service.image ? (
                          <img
                            src={service.image}
                            alt={service.name}
                            className="h-14 w-14 shrink-0 rounded-xl border border-slate-200/80 object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-slate-300">
                            <ImageOff size={16} />
                          </div>
                        )}
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-slate-800">
                              {service.name}
                            </span>
                            {service.isFeatured && (
                              <Star
                                size={13}
                                className="fill-amber-400 text-amber-500"
                              />
                            )}
                          </div>
                          {service.description && (
                            <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-slate-400">
                              {service.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-sm font-bold text-emerald-700">
                      ₹
                      {Number(
                        service.discountPrice ?? service.basePrice,
                      ).toLocaleString("en-IN")}
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                      <span className="inline-flex items-center gap-1">
                        <Clock size={13} className="text-slate-400" />
                        {service.durationMinutes} min
                      </span>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-slate-500">
                      {service.taxPercentage}%
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={service.isActive}
                        aria-label={`Toggle ${service.name} status`}
                        disabled={togglingId === service.id}
                        onClick={() => {
                          setTogglingId(service.id);
                          toggleMutation.mutate({
                            id: service.id,
                            isActive: !service.isActive,
                          });
                        }}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none disabled:opacity-50 ${
                          service.isActive ? "bg-emerald-500" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                            service.isActive ? "translate-x-5" : "translate-x-0"
                          }`}
                        />
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to="/service/$id"
                        params={{ id: service.id }}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-orange-50 hover:text-[#ff8c00]"
                      >
                        Details <ChevronRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
