import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import { ChevronRight, Loader2 } from "lucide-react";
import Pagination from "@shared/components/pagination";

const PAGE_SIZE = 10;

const ServicesTable = () => {
  const [page, setPage] = useState(1);
  const listQuery = rpc.services.packages.list.queryOptions({
    input: { page, pageSize: PAGE_SIZE },
  });
  const { data, isLoading } = useQuery(listQuery);

  return (
    <div className="w-full overflow-hidden md:p-2 space-y-6">
      <div className="flex items-center gap-3">
        <div className="px-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            All Services
          </h2>
          <p className="text-sm sm:text-md font-medium text-slate-400 mt-0.5">
            Complete catalog across every category and sub-category
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.01)]">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/40 border-b border-slate-100 text-nowrap">
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Name
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Price
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Duration
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {isLoading && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-xs text-slate-400 font-medium"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2
                        size={20}
                        className="animate-spin text-slate-300 stroke-2"
                      />
                      <span>Synchronizing ledger entries...</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && (!data || data.items.length === 0) && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-xs text-slate-400 font-bold tracking-wide"
                  >
                    No services found.
                  </td>
                </tr>
              )}

              {!isLoading &&
                data?.items.map((pkg) => (
                  <tr
                    key={pkg.id}
                    className="hover:bg-slate-50/40 transition-colors duration-150"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {pkg.name}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="text-slate-800 font-bold">
                        ₹{pkg.discountPrice ?? pkg.basePrice}
                      </span>
                      {pkg.discountPrice !== null && (
                        <span className="line-through text-slate-400 text-xs ml-1.5 font-medium">
                          ₹{pkg.basePrice}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-600">
                      {pkg.durationMinutes} mins
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[9px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wide border ${
                          pkg.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                            : "bg-slate-50 text-slate-400 border-slate-200"
                        }`}
                      >
                        {pkg.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to="/service/$id"
                        params={{ id: pkg.id }}
                        className="inline-flex items-center gap-0.5 text-[11px] font-black uppercase tracking-wider text-[#ff8f00] hover:text-[#e68000] bg-amber-500/5 hover:bg-[#ff8f00]/10 px-2.5 py-1.5 rounded-lg transition-all"
                      >
                        <span>View</span>
                        <ChevronRight size={12} className="stroke-[2.5]" />
                      </Link>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="py-2 px-4 rounded-b-2xl">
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
