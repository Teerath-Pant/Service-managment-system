import {
  Calendar,
  CalendarCheck,
  Eye,
  FileText,
  RotateCcw,
  Wrench,
  XCircle,
} from "lucide-react";
import type { BookingOutput } from "@repo/schemas/bookings";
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
};

const BookingCard = ({
  booking,
  onView,
  onCancel,
  onReschedule,
}: BookingCardProps) => {
  const canCancel = isCancellableByCustomer(booking.status);
  // "Describe your problem" request: our team picks the partner.
  const isRequest = booking.serviceSubCategoryId !== null;
  const canReschedule = !isRequest && isReschedulable(booking.status);
  const canReview = booking.status === "completed";
  const serviceTitle =
    booking.serviceName !== null &&
    booking.serviceName !== undefined &&
    booking.serviceName.trim() !== ""
      ? booking.serviceName
      : "Service Booking";
  const hasNotes = booking.notes !== null && booking.notes.trim() !== "";

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Dark Header */}
      <div className="relative overflow-hidden bg-[#111820] px-5 py-4 text-white">
        <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-[#ff8c00]/20 blur-2xl" />

        <div className="relative flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-200 ring-1 ring-white/10">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff8c00]" />
            {booking.bookingNumber}
          </span>
          <BookingStatusBadge status={booking.status} />
        </div>

        <div className="relative mt-3.5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-orange-300/90">
              Service
            </p>
            <h3 className="mt-0.5 truncate text-base sm:text-lg font-extrabold capitalize text-white">
              {serviceTitle}
            </h3>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Amount
            </p>
            <p className="mt-0.5 text-lg font-extrabold tabular-nums text-white">
              {formatCurrency(booking.totalAmount)}
            </p>
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-3">
          {/* Scheduled Visit Box */}
          <div className="flex items-center gap-3 rounded-2xl border border-orange-100/80 bg-orange-50/45 px-3.5 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#ff8c00] shadow-2xs ring-1 ring-orange-100">
              <Calendar size={16} />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {isRequest ? "Scheduled Visit" : "Booking Slot"}
              </p>
              <p className="text-xs sm:text-[13px] font-bold text-slate-800">
                {formatDateTime(booking.scheduledAt)}
              </p>
            </div>
          </div>

          {/* Customer Issue / Notes */}
          {hasNotes && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/75 px-3.5 py-2.5">
              <FileText size={14} className="mt-0.5 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Issue Note
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs font-medium text-slate-600 wrap-break-word">
                  {booking.notes}
                </p>
              </div>
            </div>
          )}

          {/* Contextual Status Notes */}
          {booking.status === "pending" && (
            <p className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
              <Wrench size={13} className="shrink-0 text-amber-600" />
              Waiting for our team to assign a partner
            </p>
          )}

          {isRequest && booking.status === "accepted" && (
            <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              <CalendarCheck size={13} className="shrink-0 text-emerald-600" />
              Order approved. A service partner will visit at this time.
            </p>
          )}

          {canReview && (
            <div className="flex items-center justify-between rounded-xl border border-orange-100 bg-orange-50/40 px-3.5 py-2.5">
              <span className="text-xs font-medium text-slate-600">
                How was the service?
              </span>
              <LeaveReviewButton bookingId={booking.id} />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 border-t border-slate-100 pt-3.5">
          <button
            type="button"
            onClick={onView}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/15 transition hover:bg-[#e67300] active:scale-[0.98]"
          >
            <Eye size={14} />
            <span>View Details</span>
          </button>

          {canReschedule && (
            <button
              type="button"
              onClick={onReschedule}
              title="Reschedule booking"
              aria-label="Reschedule booking"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#ff8c00]"
            >
              <RotateCcw size={14} />
              <span className="hidden sm:inline">Reschedule</span>
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              onClick={onCancel}
              title="Cancel booking"
              aria-label="Cancel booking"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              <XCircle size={14} />
              <span className="hidden sm:inline">Cancel</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default BookingCard;
