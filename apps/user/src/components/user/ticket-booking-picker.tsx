import { useQuery } from "@tanstack/react-query";
import { Loader2, PackageSearch } from "lucide-react";
import type { BookingOutput } from "@repo/schemas/bookings";
import { rpc } from "@shared/lib/rpc";
import BookingStatusBadge from "@/components/user/booking/booking-status-badge";
import {
  formatCurrency,
  formatDateTime,
} from "@/components/user/booking/booking-format";

const titleOf = (booking: BookingOutput) => {
  const serviceName = booking.serviceName?.trim() ?? "";
  if (serviceName !== "") {
    return serviceName;
  }
  const [first, ...rest] = booking.packageNames ?? [];
  if (first === undefined) {
    return "Service Booking";
  }
  return rest.length === 0 ? first : `${first} + ${rest.length} more`;
};

const optionClass =
  "flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white p-2.5 transition hover:border-orange-200 has-checked:border-[#ff8c00] has-checked:bg-orange-50/60 has-focus-visible:ring-2 has-focus-visible:ring-[#ff8c00]/30";

// Which booking a new ticket is about, shown with enough detail to tell them apart.
const TicketBookingPicker = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (bookingId: string) => void;
}) => {
  const { data, isLoading } = useQuery(
    rpc.bookings.getMyBookings.queryOptions({
      input: { page: 1, pageSize: 50 },
    }),
  );

  return (
    <fieldset className="min-w-0 space-y-1.5">
      <legend className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        Related Booking (Optional)
      </legend>

      <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
        <label className={optionClass}>
          <input
            type="radio"
            name="ticket-booking"
            checked={value === ""}
            onChange={() => {
              onChange("");
            }}
            className="accent-[#ff8c00]"
          />
          <span className="text-sm font-semibold text-slate-700">
            Not about a specific booking
          </span>
        </label>

        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-4 text-xs text-slate-400">
            <Loader2 size={14} className="animate-spin" /> Loading bookings...
          </div>
        )}

        {(data?.items ?? []).map((booking) => (
          <label key={booking.id} className={optionClass}>
            <input
              type="radio"
              name="ticket-booking"
              checked={value === booking.id}
              onChange={() => {
                onChange(booking.id);
              }}
              className="shrink-0 accent-[#ff8c00]"
            />
            <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-50">
              {booking.coverImage ? (
                <img
                  src={booking.coverImage}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <PackageSearch size={20} className="text-slate-300" />
              )}
            </span>
            <span className="min-w-0 flex-1 space-y-0.5">
              <span className="flex items-start justify-between gap-2">
                <span className="truncate text-sm font-bold capitalize text-slate-900">
                  {titleOf(booking)}
                </span>
                <span className="shrink-0 text-sm font-bold tabular-nums text-slate-900">
                  {formatCurrency(booking.totalAmount)}
                </span>
              </span>
              <span className="block text-xs text-slate-500">
                {formatDateTime(booking.scheduledAt)}
              </span>
              <span className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[11px] font-semibold text-slate-400">
                  {booking.bookingNumber}
                </span>
                <BookingStatusBadge status={booking.status} />
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
};

export default TicketBookingPicker;
