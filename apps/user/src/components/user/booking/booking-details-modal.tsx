import BookingPhotos from "@shared/components/booking/booking-photos";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog";
import BookingStatusBadge from "@/components/user/booking/booking-status-badge";
import { formatCurrency, formatDateTime } from "@/components/user/booking/booking-format";
import AssignedPartnerMap from "@/components/user/booking/assigned-partner-map";
import { bookingGstLabel } from "@repo/shared/gst";

type BookingDetailsModalProps = {
  bookingId: string;
  onClose: () => void;
};

const BookingDetailsModal = ({
  bookingId,
  onClose,
}: BookingDetailsModalProps) => {
  const bookingQuery = rpc.bookings.getMyBookingById.queryOptions({
    input: { id: bookingId },
  });
  const { data: booking, isLoading } = useQuery(bookingQuery);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        // !open && onClose();
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="flex flex-col w-[calc(100%-1.5rem)] sm:max-w-lg max-h-[85dvh] sm:max-h-[90vh] overflow-hidden rounded-2xl p-0 gap-0 bg-white border border-slate-100 shadow-2xl">
        <DialogHeader className="shrink-0 border-b border-slate-100 bg-white px-4 py-4 pr-12 text-left sm:px-6">
          <DialogTitle className="text-base sm:text-lg text-slate-900 font-bold break-all">
            {booking ? booking.bookingNumber : "Booking Details"}
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-xs sm:text-sm">
            Everything about this booking
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {isLoading && (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-slate-400">
              <Loader2 size={20} className="animate-spin stroke-2" />
              <span className="text-xs font-medium">Loading booking...</span>
            </div>
          )}

          {booking && (
            <div className="space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
                <BookingStatusBadge status={booking.status} />
                <span className="text-xs font-semibold text-slate-500">
                  Scheduled: {formatDateTime(booking.scheduledAt)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-slate-50/60 border border-slate-100 rounded-xl p-3.5 sm:p-4">
                <InfoRow
                  label="Subtotal"
                  value={formatCurrency(booking.subtotal)}
                />
                <InfoRow
                  label="Discount"
                  value={formatCurrency(booking.discountAmount)}
                />
                <InfoRow
                  label={bookingGstLabel(booking)}
                  value={formatCurrency(booking.taxAmount)}
                />
                <InfoRow
                  label="Total"
                  value={formatCurrency(booking.totalAmount)}
                  emphasize
                />
              </div>

              {["accepted", "partner_arrived", "in_progress"].includes(
                booking.status,
              ) && <AssignedPartnerMap bookingId={booking.id} />}

              {booking.notes !== null && (
                <InfoBlock label="Your Notes" value={booking.notes} />
              )}

              <BookingPhotos images={booking.images} issueLabel="Your photos" />

              {booking.cancelReason !== null && (
                <InfoBlock
                  label="Cancellation Reason"
                  value={booking.cancelReason}
                />
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

const InfoRow = ({
  label,
  value,
  emphasize,
}: {
  label: string;
  value: string;
  emphasize?: boolean;
}) => (
  <div>
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
      {label}
    </p>
    <p
      className={`mt-0.5 ${emphasize === undefined ? "text-sm font-bold text-slate-700" : "text-sm font-black text-slate-900"}`}
    >
      {value}
    </p>
  </div>
);

const InfoBlock = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
      {label}
    </p>
    <p className="text-sm font-medium text-slate-600 bg-slate-50/60 border border-slate-100 rounded-lg p-3 wrap-break-word">
      {value}
    </p>
  </div>
);

export default BookingDetailsModal;
