import {
  Calendar,
  CalendarCheck,
  Eye,
  FileText,
  PackageSearch,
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
  const packageNames = booking.packageNames ?? [];
  const packageTitle =
    packageNames.length === 0
      ? "Service Booking"
      : packageNames.length === 1
        ? packageNames[0]
        : `${packageNames[0]} + ${packageNames.length - 1} more`;
  const serviceTitle =
    booking.serviceName !== null &&
    booking.serviceName !== undefined &&
    booking.serviceName.trim() !== ""
      ? booking.serviceName
      : packageTitle;
  const hasNotes = booking.notes !== null && booking.notes.trim() !== "";
  const hasCoverImage =
    booking.coverImage !== null &&
    booking.coverImage !== undefined &&
    booking.coverImage !== "";

  return (
    <article className="rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-2xs transition hover:border-slate-300/80 hover:shadow-md">
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
        {/* Left: Large Service Image */}
        <div className="flex h-44 w-full sm:h-36 sm:w-36 md:h-40 md:w-40 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-50">
          {hasCoverImage ? (
            <img
              src={booking.coverImage ?? ""}
              alt={serviceTitle}
              className="h-full w-full object-cover"
            />
          ) : (
            <PackageSearch className="h-10 w-10 text-slate-300" />
          )}
        </div>

        {/* Right: Top details + Bottom CTA buttons */}
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
          <div className="space-y-3">
            {/* Top row: Booking ID, status, service name & amount */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold tracking-wide text-slate-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#ff8c00]" />
                    {booking.bookingNumber}
                  </span>
                  <BookingStatusBadge status={booking.status} />
                </div>

                <h3 className="mt-2 text-base sm:text-lg font-extrabold capitalize text-slate-900 wrap-break-words">
                  {serviceTitle}
                </h3>

                <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Calendar size={13} className="shrink-0 text-[#ff8c00]" />
                  <span>
                    {isRequest ? "Scheduled Visit:" : "Booking Slot:"}{" "}
                    {formatDateTime(booking.scheduledAt)}
                  </span>
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Total
                </p>
                <p className="text-lg sm:text-xl font-black tabular-nums text-slate-900">
                  {formatCurrency(booking.totalAmount)}
                </p>
              </div>
            </div>

            {/* Customer Issue / Notes */}
            {hasNotes && (
              <div className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-2">
                <FileText size={13} className="mt-0.5 shrink-0 text-slate-400" />
                <p className="line-clamp-2 text-xs font-medium text-slate-600 wrap-break-words">
                  {booking.notes}
                </p>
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
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-100 bg-orange-50/40 px-3.5 py-2">
                <span className="text-xs font-medium text-slate-700">
                  How was the service?
                </span>
                <LeaveReviewButton bookingId={booking.id} />
              </div>
            )}
          </div>

          {/* Bottom CTA Buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
            {canReschedule && (
              <button
                type="button"
                onClick={onReschedule}
                title="Reschedule booking"
                aria-label="Reschedule booking"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#ff8c00] cursor-pointer"
              >
                <RotateCcw size={14} />
                <span>Reschedule</span>
              </button>
            )}

            {canCancel && (
              <button
                type="button"
                onClick={onCancel}
                title="Cancel booking"
                aria-label="Cancel booking"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 cursor-pointer"
              >
                <XCircle size={14} />
                <span>Cancel</span>
              </button>
            )}

            <button
              type="button"
              onClick={onView}
              className="inline-flex flex-1 sm:flex-initial items-center justify-center gap-1.5 rounded-xl bg-[#ff8c00] px-5 py-2 text-xs font-bold text-white shadow-sm shadow-orange-500/15 transition hover:bg-[#e67300] active:scale-[0.98] cursor-pointer"
            >
              <Eye size={14} />
              <span>View Details</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default BookingCard;
