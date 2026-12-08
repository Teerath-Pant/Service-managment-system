import { Calendar, Eye, RotateCcw, UserSearch, XCircle } from "lucide-react";
import type { BookingOutput } from "@repo/schemas/bookings";
import { VISITING_CHARGE } from "@repo/shared/service-area";
import BookingStatusBadge from "@/components/user/booking/booking-status-badge";
import {
  formatCurrency,
  formatDateTime,
  isCancellableByCustomer,
  isReschedulable,
} from "@/components/user/booking/booking-format";
import LeaveReviewButton from "@/components/review/leave-review-button";

type BookingCardProps = {
  booking: BookingOutput;
  onView: () => void;
  onCancel: () => void;
  onReschedule: () => void;
  onChoosePartner: () => void;
};

const BookingCard = ({
  booking,
  onView,
  onCancel,
  onReschedule,
  onChoosePartner,
}: BookingCardProps) => {
  const canCancel = isCancellableByCustomer(booking.status);
  // "Describe your problem" request: our team picks the partner.
  const isRequest = booking.serviceSubCategoryId !== null;
  const canReschedule = !isRequest && isReschedulable(booking.status);
  const canReview = booking.status === "completed";

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.01)] p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Booking
          </p>
          <p className="text-base font-black text-slate-900">
            {booking.bookingNumber}
          </p>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>

      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Calendar size={14} className="stroke-[2.2] text-slate-400" />
        {isRequest && "Visit: "}
        {formatDateTime(booking.scheduledAt)}
      </div>

      {isRequest && (
        <div className="text-xs space-y-1">
          <p className="font-bold text-slate-800">{booking.serviceName}</p>
          <p className="text-slate-500 wrap-break-word">{booking.notes}</p>
          {booking.status === "pending" && (
            <p className="font-semibold text-amber-700">
              Waiting for our team to assign a partner
            </p>
          )}
          {booking.status === "accepted" && (
            <p className="font-semibold text-emerald-700">
              Order approved. Visiting charge ₹{VISITING_CHARGE} only.
            </p>
          )}
        </div>
      )}
      {canReview && (

        <LeaveReviewButton bookingId={booking.id} />
      )}

      {!isRequest && booking.status === "pending" && (
        <button
          onClick={onChoosePartner}
          className="w-full flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] px-3 py-2 rounded-lg transition-all"
        >
          <UserSearch size={13} />
          Choose partner
        </button>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Total
          </p>
          <p className="text-sm font-black text-slate-900">
            {formatCurrency(booking.totalAmount)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onView}
            className="flex items-center gap-1 text-[11px] font-black uppercase tracking-wider text-[#ff8f00] hover:text-[#e68000] bg-amber-500/5 hover:bg-[#ff8f00]/10 px-2.5 py-1.5 rounded-lg transition-all"
          >
            <Eye size={12} className="stroke-[2.5]" />
            <span>View</span>
          </button>

          {canReschedule && (
            <button
              onClick={onReschedule}
              title="Reschedule"
              className="text-slate-400 hover:text-[#ff8f00] hover:bg-amber-50 p-1.5 rounded-lg transition-colors duration-150"
            >
              <RotateCcw size={14} className="stroke-[2.2]" />
            </button>
          )}

          {canCancel && (
            <button
              onClick={onCancel}
              title="Cancel booking"
              className="text-slate-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition-colors duration-150"
            >
              <XCircle size={14} className="stroke-[2.2]" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingCard;
