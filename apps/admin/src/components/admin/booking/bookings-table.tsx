import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Eye, Loader2, ClipboardList, ChevronDown } from "lucide-react";
import { BookingStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import BookingStatusBadge from "@/components/admin/booking/booking-status-badge";
import BookingDetailsModal from "@/components/admin/booking/booking-details-modal";
import { formatCurrency, formatDateTime } from "@/components/admin/booking/booking-format";

const PAGE_SIZE = 10;

const STATUS_FILTERS: { label: string; value: BookingStatus }[] = [
  { label: "Pending", value: BookingStatus.pending },
  { label: "Assigned", value: BookingStatus.assigned },
  { label: "Accepted", value: BookingStatus.accepted },
  { label: "Partner Arrived", value: BookingStatus.partner_arrived },
  { label: "In Progress", value: BookingStatus.in_progress },
  { label: "Completed", value: BookingStatus.completed },
  { label: "Cancelled", value: BookingStatus.cancelled },
  { label: "Refunded", value: BookingStatus.refunded },
];
const isBookingStatus = (value: string): value is BookingStatus =>
  (BookingStatus.values as readonly string[]).includes(value);

const BookingsTable = () => {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<BookingStatus>(BookingStatus.pending);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null,
  );

  const listQuery = rpc.bookings.listAll.queryOptions({
    input: {
      page,
      pageSize: PAGE_SIZE,
      status,
    },
    // New requests show up without a manual refresh.
    refetchInterval: 10_000,
  });
  const { data, isLoading } = useQuery(listQuery);

  return (
    <div className="w-full overflow-hidden md:p-2 space-y-6">
      {/* Structural Header Area */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="px-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Bookings
            </h2>
            <p className="text-sm sm:text-md font-medium text-slate-400 mt-0.5">
              Track, assign and manage customer bookings
            </p>
          </div>
        </div>

        {/* Status filter dropdown */}
        <div className="relative w-full sm:w-46">
          <select
            value={status}
            onChange={(e) => {
              const { value } = e.target;
              if (isBookingStatus(value)) {
                setStatus(value);
                setPage(1);
              }
            }}
            className="w-full appearance-none text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-lg pl-3 pr-8 py-2.5 focus:outline-none focus:border-[#ff8f00] focus:ring-1 focus:ring-[#ff8f00] transition-colors cursor-pointer"
          >
            {STATUS_FILTERS.map((filter) => (
              <option key={filter.value} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={14}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.01)]">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/40 border-b border-slate-100 text-nowrap">
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Customer
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Scheduled At
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Total
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="py-3 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">
                  Actions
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
                      <span>Fetching bookings...</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && (!data || data.items.length === 0) && (
                <tr>
                  <td colSpan={5} className="py-14 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                      <ClipboardList size={22} className="stroke-[1.5]" />
                      <span className="text-xs font-bold tracking-wide">
                        No bookings found for this filter.
                      </span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading &&
                data?.items.map((booking) => (
                  <tr
                    key={booking.id}
                    className="hover:bg-slate-50/40 transition-colors duration-150"
                  >
                    <td className="py-3.5 px-4 font-bold text-slate-800">
                      {booking.customerName}
                      {booking.serviceName && (
                        <span className="block text-[11px] font-semibold text-[#ff8f00]">
                          Request: {booking.serviceName}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-600">
                      {formatDateTime(booking.scheduledAt)}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-bold text-slate-700">
                      {formatCurrency(booking.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end">
                        <button
                          aria-label="View booking"
                          onClick={() => {
                            setSelectedBookingId(booking.id);
                          }}
                          className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-[#ff8f00] hover:text-[#e68000] bg-amber-500/5 hover:bg-[#ff8f00]/10 px-2.5 py-1.5 rounded-lg transition-all"
                        >
                          <Eye size={12} className="stroke-[2.5]" />
                          <span>View</span>
                        </button>
                      </div>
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

      {selectedBookingId !== null && selectedBookingId !== "" && (
        <BookingDetailsModal
          bookingId={selectedBookingId}
          onClose={() => {
            setSelectedBookingId(null);
          }}
        />
      )}
    </div>
  );
};

export default BookingsTable;
