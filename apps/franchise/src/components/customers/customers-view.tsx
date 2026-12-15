import Pagination from "@shared/components/pagination";
import { useQuery } from "@tanstack/react-query";
import { Eye, Search, Users } from "lucide-react";
import { useState } from "react";
import { franchiseCustomerQueries } from "@/apis/customers.api";
import { CustomerDetailsModal } from "@/components/customers/customer-details-modal";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import type { FranchiseCustomer } from "@/schema/customer.schema";

const PAGE_SIZE = 10;

export function CustomersView() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] =
    useState<FranchiseCustomer | null>(null);

  const { data, isLoading } = useQuery(
    franchiseCustomerQueries.list({
      page,
      pageSize: PAGE_SIZE,
      search: search.trim() === "" ? undefined : search.trim(),
    }),
  );

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Users}
        title="Customer Management"
        description="View territory customers, contact details, and complete booking history."
        badge={
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            {data?.total ?? 0} customers
          </span>
        }
      />

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search customer by name, email, or phone…"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-10 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {isLoading && <LoadingState label="Loading customers…" />}

        {!isLoading && items.length === 0 && (
          <EmptyState
            icon={Users}
            title="No Customers Found"
            description="Customers who book services in your franchise territory will appear here once connected to the backend API."
          />
        )}

        {!isLoading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-3">Customer</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">City / Address</th>
                  <th className="px-4 py-3">Bookings</th>
                  <th className="px-4 py-3">Total Spent</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-bold text-slate-800">
                      {customer.fullName}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-slate-700">
                        {customer.phone ?? "—"}
                      </p>
                      <p className="text-slate-400">{customer.email}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {customer.city ?? customer.addressLine ?? "—"}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-700">
                      {customer.totalBookings}
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-900">
                      ₹{customer.totalSpent}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCustomer(customer);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] hover:bg-orange-100"
                      >
                        <Eye size={13} />
                        <span>Details</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-slate-100 px-6 py-3">
          <Pagination
            page={data?.page ?? page}
            totalPages={data?.totalPages ?? 1}
            pageSize={PAGE_SIZE}
            totalItems={data?.total ?? 0}
            itemsCount={items.length}
            onPageChange={setPage}
          />
        </div>
      </div>

      {selectedCustomer !== null && (
        <CustomerDetailsModal
          customer={selectedCustomer}
          onClose={() => {
            setSelectedCustomer(null);
          }}
        />
      )}
    </div>
  );
}
