import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { rpc } from "@shared/lib/rpc";
import {
  Calendar,
  CalendarDays,
  Eye,
  Loader2,
  MapPin,
  Search,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import Pagination from "@shared/components/pagination";
import { StatCard } from "@/components/admin/shared/stat-card";
import BookingStatusBadge from "@/components/admin/booking/booking-status-badge";
import { formatCurrency } from "@/components/admin/booking/booking-format";

const PAGE_SIZE = 10;

const formatGender = (gender: string | null) => {
  if (gender === null || gender === "") {
    return "Not Specified";
  }
  return gender
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const AdminCustomersTable = () => {
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null,
  );

  const listQuery = rpc.customerProfiles.listAll.queryOptions({
    input: { page, pageSize: PAGE_SIZE },
  });
  const { data, isLoading } = useQuery(listQuery);

  const visibleCustomers = useMemo(() => {
    if (!data) {
      return [];
    }
    if (!searchTerm.trim()) {
      return data.items;
    }
    const term = searchTerm.toLowerCase();
    return data.items.filter(
      (c) =>
        c.name.toLowerCase().includes(term) ||
        c.email.toLowerCase().includes(term),
    );
  }, [data, searchTerm]);

  const addressSetCount =
    data?.items.filter((c) => c.defaultAddressId !== null).length ?? 0;
  const profileCompleteCount =
    data?.items.filter((c) => c.gender !== null && c.dob !== null).length ?? 0;

  const selectedCustomer = data?.items.find((c) => c.id === selectedCustomerId);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Customers"
          value={data?.total ?? "…"}
          note="Registered customer accounts"
          badge="Directory"
          icon={Users}
          tone="blue"
        />
        <StatCard
          label="Default Address Set"
          value={data ? `${addressSetCount} / ${data.items.length}` : "…"}
          note={`Customers on page ${page} with address`}
          badge="Booking Ready"
          icon={MapPin}
          tone="emerald"
        />
        <StatCard
          label="Complete Profiles"
          value={data ? `${profileCompleteCount} / ${data.items.length}` : "…"}
          note="Gender & date of birth filled"
          badge="Page Snapshot"
          icon={UserCheck}
          tone="indigo"
        />
      </div>

      <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="relative w-full max-w-sm">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pr-3 pl-9 text-sm placeholder-slate-400 transition-colors focus:border-[#ff8c00] focus:bg-white focus:outline-none"
              placeholder="Filter this page by name or email..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
              }}
            />
          </div>
          {data !== undefined && (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-600">
              {visibleCustomers.length} shown of {data.total}
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Customer
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Email
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Franchise
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Gender
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Date of Birth
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Default Address
                </th>
                <th className="px-6 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-12 text-center text-sm text-slate-400"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2
                        size={20}
                        className="animate-spin text-slate-300"
                      />
                      <span>Loading customers…</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading &&
                visibleCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
                    <td className="px-6 py-3.5">
                      <div className="flex items-center space-x-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-[#ff8c00]">
                          {customer.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-sm font-bold text-slate-800">
                          {customer.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {customer.email}
                    </td>
                    <td className="px-4 py-3.5 text-sm">
                      {customer.franchiseName === null ? (
                        <span
                          title="No address yet, or no franchise serves the pincode"
                          className="text-xs text-slate-400"
                        >
                          Not in an area
                        </span>
                      ) : (
                        <span className="inline-flex max-w-40 truncate rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-orange-800">
                          {customer.franchiseName}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {formatGender(customer.gender)}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {customer.dob === null
                        ? "Not Added"
                        : new Date(customer.dob).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                    </td>
                    <td className="px-4 py-3.5 text-sm">
                      {customer.defaultAddressId === null ? (
                        <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-500">
                          Not Set
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full border border-emerald-200/70 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          Set
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-right text-sm">
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          aria-label="View details"
                          onClick={() => {
                            setSelectedCustomerId(customer.id);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] transition-colors hover:bg-orange-100"
                          title="View Details"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

              {!isLoading && visibleCustomers.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-sm font-medium text-slate-400"
                  >
                    No customers found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-auto border-t border-slate-100 bg-white px-6 py-3">
          {data && (
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              pageSize={PAGE_SIZE}
              totalItems={data.total}
              itemsCount={data.items.length}
              onPageChange={setPage}
            />
          )}
        </div>
      </div>

      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                Customer Details
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => {
                  setSelectedCustomerId(null);
                }}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 text-lg font-bold text-[#ff8c00]">
                {selectedCustomer.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-slate-900">
                  {selectedCustomer.name}
                </p>
                <p className="text-xs text-slate-500">
                  {selectedCustomer.email}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <DetailRow
                label="Gender"
                value={formatGender(selectedCustomer.gender)}
              />
              <DetailRow
                label="Date of Birth"
                value={
                  <span className="flex items-center gap-1">
                    <Calendar size={12} />
                    {selectedCustomer.dob === null
                      ? "Not Added"
                      : new Date(selectedCustomer.dob).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                  </span>
                }
              />
              <DetailRow
                label="Default Address"
                value={
                  <span className="flex items-center gap-1">
                    <MapPin size={12} />
                    {selectedCustomer.defaultAddressId === null
                      ? "Not Set"
                      : "Set"}
                  </span>
                }
              />
              <DetailRow
                label="Customer Since"
                value={new Date(selectedCustomer.createdAt).toLocaleDateString(
                  "en-IN",
                  {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  },
                )}
              />
            </div>

            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Customer ID
              </p>
              <p className="overflow-x-auto rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600">
                {selectedCustomer.id}
              </p>
            </div>

            <CustomerRecentBookings userId={selectedCustomer.userId} />

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                to="/bookings"
                search={{
                  customerId: selectedCustomer.userId,
                  customerName: selectedCustomer.name,
                }}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 py-2.5 text-xs font-bold text-[#e67300] transition hover:bg-orange-100"
              >
                <CalendarDays size={14} />
                <span>View Bookings</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSelectedCustomerId(null);
                }}
                className="rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function CustomerRecentBookings({ userId }: { userId: string }) {
  const { data, isLoading } = useQuery(
    rpc.bookings.listAll.queryOptions({
      input: { page: 1, pageSize: 3, customerId: userId },
    }),
  );

  return (
    <div className="space-y-2 border-t border-slate-100 pt-3">
      <div className="flex items-center justify-between">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Recent Bookings
        </p>
        {data !== undefined && (
          <span className="text-[11px] font-semibold text-slate-400">
            {data.total} total
          </span>
        )}
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Loader2 size={13} className="animate-spin" />
          <span>Loading bookings…</span>
        </div>
      )}

      {!isLoading && data?.items.length === 0 && (
        <p className="rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-xs text-slate-400">
          No bookings yet.
        </p>
      )}

      {data && data.items.length > 0 && (
        <div className="space-y-1.5">
          {data.items.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/60 px-3 py-2 text-xs"
            >
              <div>
                <span className="font-mono font-bold text-slate-700">
                  {b.bookingNumber}
                </span>
                <span className="ml-2 font-semibold text-slate-500">
                  {formatCurrency(b.totalAmount)}
                </span>
              </div>
              <BookingStatusBadge status={b.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) => (
  <div className="space-y-0.5 rounded-xl border border-slate-100 bg-slate-50/50 p-2.5">
    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
      {label}
    </p>
    <div className="font-semibold text-slate-800">{value}</div>
  </div>
);

export default AdminCustomersTable;
