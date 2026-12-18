import Pagination from "@shared/components/pagination";
import { useQuery } from "@tanstack/react-query";
import { CalendarDays, Eye, Search } from "lucide-react";
import { useState } from "react";
import { franchiseBookingQueries } from "@/apis/bookings.api";
import { BookingDetailsModal } from "@/components/bookings/booking-details-modal";
import { EmptyState, LoadingState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { BookingStatusBadge } from "@/components/shared/status-badges";
import type {
  FranchiseBooking,
  FranchiseBookingTab,
} from "@/schema/booking.schema";

const PAGE_SIZE = 10;

const BOOKING_TABS: { id: FranchiseBookingTab; label: string }[] = [
  { id: "all", label: "All Bookings" },
  { id: "new", label: "New" },
  { id: "pending", label: "Pending" },
  { id: "assigned", label: "Assigned" },
  { id: "in_progress", label: "In-Progress" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

export function BookingsView() {
  const [tab, setTab] = useState<FranchiseBookingTab>("all");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedBooking, setSelectedBooking] =
    useState<FranchiseBooking | null>(null);

  const { data, isLoading } = useQuery(
    franchiseBookingQueries.list({
      page,
      pageSize: PAGE_SIZE,
      tab,
      search: search.trim() === "" ? undefined : search.trim(),
      dateFrom: dateFrom === "" ? undefined : dateFrom,
      dateTo: dateTo === "" ? undefined : dateTo,
    }),
  );

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={CalendarDays}
        title="Booking Management"
        description="Track territory bookings across statuses, inspect details, assign partners, and manage job progress."
        badge={
          <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
            {data?.total ?? 0} bookings
          </span>
        }
      />

      {/* Tabs + Search Filters */}
      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap gap-1.5 border-b border-slate-100 pb-3">
          {BOOKING_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setPage(1);
              }}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                tab === item.id
                  ? "bg-orange-50 text-[#e67300] ring-1 ring-orange-200"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search booking #, customer, or partner…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2 pr-3.5 pl-10 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none"
            />
          </div>

          <input
            type="date"
            aria-label="Filter from date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
          />

          <input
            type="date"
            aria-label="Filter to date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Bookings Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {isLoading && <LoadingState label="Loading bookings…" />}

        {!isLoading && items.length === 0 && (
          <EmptyState
            icon={CalendarDays}
            title="No Bookings Found"
            description="No bookings match the selected status filter yet. Incoming customer orders for your territory will appear here automatically."
          />
        )}

        {!isLoading && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse whitespace-nowrap text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-3">Booking #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Scheduled</th>
                  <th className="px-4 py-3">Partner</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50/60">
                    <td className="px-6 py-3.5 font-mono text-xs font-bold text-slate-800">
                      {booking.bookingNumber}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-800">
                        {booking.customerName}
                      </p>
                      <p className="text-xs text-slate-400">
                        {booking.customerPhone ?? booking.customerEmail}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600">
                      {new Date(booking.scheduledAt).toLocaleString("en-IN", {
                        timeZone: "Asia/Kolkata",
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                      {booking.partnerName ?? "Unassigned"}
                    </td>
                    <td className="px-4 py-3.5">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-900">
                      ₹{booking.totalAmount}
                    </td>
                    <td className="px-6 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedBooking(booking);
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

      {selectedBooking !== null && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={() => {
            setSelectedBooking(null);
          }}
        />
      )}
    </div>
  );
}
