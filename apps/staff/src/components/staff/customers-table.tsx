import type { CustomerProfileListOutput } from "@repo/schemas/customer-profile";
import { StaffPermission } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  Eye,
  Loader2,
  MapPin,
  Search,
  ShieldAlert,
  Users,
} from "lucide-react";
import { useState } from "react";
import { formatCurrency } from "@/components/staff/booking/booking-format";
import BookingStatusBadge from "@/components/staff/booking/booking-status-badge";
import { PageHeader } from "@/components/staff/shared/page-header";
import { useStaffContext } from "@/hooks/use-staff-context";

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

function CustomerBookingsDialog({
  customer,
  canViewBookings,
  onClose,
}: {
  customer: CustomerProfileListOutput;
  canViewBookings: boolean;
  onClose: () => void;
}) {
  const bookingsQuery = useQuery(
    rpc.bookings.listAll.queryOptions({
      input: {
        page: 1,
        pageSize: 10,
        customerId: customer.userId,
      },
      enabled: canViewBookings,
    }),
  );

  const bookings = bookingsQuery.data?.items ?? [];

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="max-h-[80vh] overflow-y-auto bg-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-bold text-slate-900">
            {customer.name}
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            {customer.email} · {formatGender(customer.gender)}
          </DialogDescription>
        </DialogHeader>

        {!canViewBookings && (
          <p className="rounded-xl bg-slate-50 px-4 py-6 text-center text-xs text-slate-500">
            Booking permission is required to inspect customer booking history.
          </p>
        )}

        {canViewBookings && bookingsQuery.isLoading && (
          <div className="flex items-center justify-center py-8 text-xs text-slate-400">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#ff8c00]" />
            Loading customer bookings...
          </div>
        )}

        {canViewBookings &&
          !bookingsQuery.isLoading &&
          bookings.length === 0 && (
            <p className="py-8 text-center text-xs font-medium text-slate-400">
              No bookings placed by this customer yet.
            </p>
          )}

        {canViewBookings && !bookingsQuery.isLoading && bookings.length > 0 && (
          <div className="space-y-2.5">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-800">
                      #{b.bookingNumber}
                    </span>
                    <BookingStatusBadge status={b.status} />
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {b.serviceName ?? "Service Booking"} ·{" "}
                    {b.scheduledAt.toLocaleDateString("en-IN", {
                      timeZone: "Asia/Kolkata",
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <span className="font-mono text-xs font-bold text-slate-800">
                  {formatCurrency(b.totalAmount)}
                </span>
              </div>
            ))}
            <div className="pt-1 text-right">
              <Link
                to="/bookings"
                search={{ customerId: customer.userId }}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#ff8c00] hover:underline"
              >
                <CalendarDays size={13} /> View all in Bookings
              </Link>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default function CustomersTable() {
  const { hasPermission } = useStaffContext();
  const canViewCustomers = hasPermission(StaffPermission.manage_customers);
  const canViewBookings = hasPermission(StaffPermission.manage_bookings);

  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] =
    useState<CustomerProfileListOutput | null>(null);

  const listQuery = useQuery(
    rpc.customerProfiles.listAll.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
      enabled: canViewCustomers,
    }),
  );

  if (!canViewCustomers) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-8 text-center">
        <ShieldAlert className="mx-auto mb-2 h-8 w-8 text-amber-600" />
        <p className="text-sm font-bold text-slate-800">
          Customer Access Permission Required
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Ask your Franchise Owner to enable the &ldquo;Customers&rdquo;
          permission for your account.
        </p>
      </div>
    );
  }

  const rawItems = listQuery.data?.items ?? [];
  const total = listQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const term = searchTerm.trim().toLowerCase();
  const visibleCustomers =
    term === ""
      ? rawItems
      : rawItems.filter(
          (c) =>
            c.name.toLowerCase().includes(term) ||
            c.email.toLowerCase().includes(term),
        );

  return (
    <div className="space-y-6">
      <PageHeader
        icon={Users}
        title="Customers"
        description="View customer accounts registered or booking inside your franchise territory."
        badge={
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 shadow-xs ring-1 ring-slate-200/80">
            {total} {total === 1 ? "customer" : "customers"}
          </span>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
        <div className="relative w-full max-w-md">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
            }}
            placeholder="Filter page by customer name or email..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3.5 pl-10 text-sm text-slate-800 placeholder-slate-400 focus:border-[#ff8c00] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-3.5">Customer</th>
                <th className="px-6 py-3.5">Gender</th>
                <th className="px-6 py-3.5">Default Address</th>
                <th className="px-6 py-3.5">Joined</th>
                <th className="px-6 py-3.5 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {listQuery.isLoading && (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-400">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
                    <span className="text-xs font-medium">
                      Loading customers...
                    </span>
                  </td>
                </tr>
              )}
              {!listQuery.isLoading && visibleCustomers.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-sm font-medium text-slate-400"
                  >
                    No customers found for your franchise yet.
                  </td>
                </tr>
              )}
              {!listQuery.isLoading &&
                visibleCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-bold text-slate-900">
                        {customer.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {customer.email}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs font-semibold text-slate-600">
                      {formatGender(customer.gender)}
                    </td>
                    <td className="px-6 py-4 text-xs">
                      {customer.defaultAddressId === null ? (
                        <span className="text-slate-400">Not set</span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-bold text-emerald-700">
                          <MapPin size={12} /> Address Saved
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">
                      {customer.createdAt.toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCustomer(customer);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-orange-50 hover:text-[#ff8c00]"
                      >
                        <Eye size={13} /> Bookings
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-6 py-3.5">
          <Pagination
            page={page}
            totalPages={totalPages}
            pageSize={PAGE_SIZE}
            totalItems={total}
            itemsCount={rawItems.length}
            onPageChange={setPage}
          />
        </div>
      </div>

      {selectedCustomer !== null && (
        <CustomerBookingsDialog
          customer={selectedCustomer}
          canViewBookings={canViewBookings}
          onClose={() => {
            setSelectedCustomer(null);
          }}
        />
      )}
    </div>
  );
}
