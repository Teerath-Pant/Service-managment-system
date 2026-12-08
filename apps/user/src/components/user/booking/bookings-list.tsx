import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Loader2, PackageSearch } from "lucide-react";
import { BookingStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import BookingCard from "@/components/user/booking/booking-card";
import BookingDetailsModal from "@/components/user/booking/booking-details-modal";
import ChoosePartnerDialog from "@/components/user/booking/choose-partner-dialog";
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
  const [chooseFor, setChooseFor] = useState<{ id: string; addressId: string } | null>(null);

  const listQuery = rpc.bookings.getMyBookings.queryOptions({
    input: {
      page,
      pageSize: PAGE_SIZE,
      ...(status === "all" ? {} : { status }),
    },
    // Approval shows up without a manual refresh.
    refetchInterval: 10_000,
  });
  const { data, isLoading } = useQuery(listQuery);

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 p-4 sm:p-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          My Bookings
        </h2>
        <p className="text-sm font-medium text-slate-400 mt-0.5">
          Track, reschedule or cancel your service bookings
        </p>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            onClick={() => {
              setStatus(filter.value);
              setPage(1);
            }}
            className={`whitespace-nowrap text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all ${
              status === filter.value
                ? "bg-[#ff8f00] text-white border-[#e68000] shadow-sm"
                : "bg-white text-slate-500 border-slate-200 hover:border-[#ff8f00]/40 hover:text-[#e68000]"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400">
          <Loader2 size={22} className="animate-spin stroke-2" />
          <span className="text-xs font-medium">Loading your bookings...</span>
        </div>
      )}

      {!isLoading && (!data || data.items.length === 0) && (
        <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400">
          <PackageSearch size={26} className="stroke-[1.5]" />
          <span className="text-xs font-bold tracking-wide">
            No bookings found for this filter.
          </span>
        </div>
      )}

      {!isLoading && data && data.items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {data.items.map((booking) => (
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
              onChoosePartner={() => {
                setChooseFor({ id: booking.id, addressId: booking.addressId });
              }}
            />
          ))}
        </div>
      )}

      {data && data.items.length > 0 && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          pageSize={PAGE_SIZE}
          totalItems={data.total}
          itemsCount={data.items.length}
          onPageChange={setPage}
        />
      )}

      {chooseFor !== null && (
        <ChoosePartnerDialog
          bookingId={chooseFor.id}
          addressId={chooseFor.addressId}
          onClose={() => {
            setChooseFor(null);
          }}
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
      {/* {reviewId !== null && (
        <BookingDetailsModal
          bookingId={viewId}
          onClose={() => {
            setViewId(null);
          }}
        />
      )} */}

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
  );
};

export default BookingsList;
