import { pollEvery } from "@shared/lib/smart-polling";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  Loader2,
  PackageSearch,
} from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import { BookingStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import BookingCard from "@/components/user/booking/booking-card";
import BookingDetailsModal from "@/components/user/booking/booking-details-modal";
import CancelBookingDialog from "@/components/user/booking/cancel-booking-dialog";
import RescheduleBookingDialog from "@/components/user/booking/reschedule-booking-dialog";

const PAGE_SIZE = 8;

// getMyBookings' `status` filter is optional on the contract, so "All" is a
// real request here (unlike the admin listAll endpoint).
const STATUS_FILTERS: { label: string; value: BookingStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: BookingStatus.pending },
  { label: "Assigned", value: BookingStatus.assigned },
  { label: "Confirmed", value: BookingStatus.accepted },
  { label: "In Progress", value: BookingStatus.in_progress },
  { label: "Completed", value: BookingStatus.completed },
  { label: "Cancelled", value: BookingStatus.cancelled },
];

const BookingsList = () => {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<BookingStatus | "all">("all");
  const [viewId, setViewId] = useState<string | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);

  const listQuery = rpc.bookings.getMyBookings.queryOptions({
    input: {
      page,
      pageSize: PAGE_SIZE,
      ...(status === "all" ? {} : { status }),
    },
    // Approval shows up without a manual refresh.
    refetchInterval: pollEvery(30_000),
  });
  const { data, isLoading } = useQuery(listQuery);
  const items = data?.items ?? [];

  return (
    <div className="min-h-[80vh] bg-slate-50/60 py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#e67300] ring-1 ring-orange-200/70">
              <CalendarCheck size={12} /> Booking History
            </span>
            <div className="mt-2 flex items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                My Bookings
              </h1>
              {data !== undefined && (
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-slate-600 ring-1 ring-slate-200/80">
                  {data.total}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Track, reschedule or cancel your service bookings
            </p>
          </div>

          <Link
            to="/service"
            search={{ city: "rudrapur" }}
            className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#ff8c00] to-[#e67300] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/15 transition hover:brightness-105 active:scale-[0.98]"
          >
            Book a Service <ArrowRight size={14} />
          </Link>
        </div>

        {/* Status Filter Pills */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-2xs">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {STATUS_FILTERS.map((filter) => {
              const active = status === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => {
                    setStatus(filter.value);
                    setPage(1);
                  }}
                  className={`whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-[#111820] text-white shadow-xs"
                      : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading && (
          <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400">
            <Loader2 size={24} className="animate-spin text-[#ff8c00]" />
            <span className="text-xs font-semibold">
              Loading your bookings...
            </span>
          </div>
        )}

        {!isLoading && items.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-100">
              <PackageSearch size={26} strokeWidth={1.7} />
            </div>
            <p className="text-base font-bold text-slate-900">
              No bookings found
            </p>
            <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
              {status === "all"
                ? "You haven't booked a service yet. Pick a service to get started."
                : "No bookings match the selected status filter right now."}
            </p>
            {status === "all" ? (
              <Link
                to="/service"
                search={{ city: "rudrapur" }}
                className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#e67300]"
              >
                Explore Services <ArrowRight size={14} />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setStatus("all");
                  setPage(1);
                }}
                className="mt-5 inline-flex items-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Show All Bookings
              </button>
            )}
          </div>
        )}

        {!isLoading && items.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {items.map((booking) => (
              <BookingCard
                key={booking.id}
                booking={booking}
                onView={() => {
                  setViewId(booking.id);
                }}
                onCancel={() => {
                  setCancelId(booking.id);
                }}
                onReschedule={() => {
                  setRescheduleId(booking.id);
                }}
              />
            ))}
          </div>
        )}

        {data !== undefined && items.length > 0 && (
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            pageSize={PAGE_SIZE}
            totalItems={data.total}
            itemsCount={items.length}
            onPageChange={setPage}
          />
        )}

        {viewId !== null && (
          <BookingDetailsModal
            bookingId={viewId}
            onClose={() => {
              setViewId(null);
            }}
          />
        )}

        {cancelId !== null && (
          <CancelBookingDialog
            bookingId={cancelId}
            onClose={() => {
              setCancelId(null);
            }}
          />
        )}

        {rescheduleId !== null && (
          <RescheduleBookingDialog
            bookingId={rescheduleId}
            onClose={() => {
              setRescheduleId(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default BookingsList;
