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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            {booking ? booking.bookingNumber : "Booking Details"}
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            Everything about this booking
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex flex-col items-center justify-center gap-2 py-10 text-slate-400">
            <Loader2 size={20} className="animate-spin stroke-2" />
            <span className="text-xs font-medium">Loading booking...</span>
          </div>
        )}

        {booking && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <BookingStatusBadge status={booking.status} />
              <span className="text-xs font-semibold text-slate-400">
                Scheduled: {formatDateTime(booking.scheduledAt)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 bg-slate-50/60 border border-slate-100 rounded-xl p-4">
              <InfoRow
                label="Subtotal"
                value={formatCurrency(booking.subtotal)}
              />
              <InfoRow
                label="Discount"
                value={formatCurrency(booking.discountAmount)}
              />
              <InfoRow label="Tax" value={formatCurrency(booking.taxAmount)} />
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

            {booking.images.length > 0 && (
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                  Your Photos
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {booking.images.map((img) => (
                    <a
                      key={img.id}
                      href={img.imageUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="h-24 w-24 overflow-hidden rounded-xl bg-slate-100"
                    >
                      <img
                        src={img.imageUrl}
                        alt="Problem photo"
                        className="h-full w-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {booking.cancelReason !== null && (
              <InfoBlock
                label="Cancellation Reason"
                value={booking.cancelReason}
              />
            )}
          </div>
        )}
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
    <p className="text-sm font-medium text-slate-600 bg-slate-50/60 border border-slate-100 rounded-lg p-3">
      {value}
    </p>
  </div>
);

export default BookingDetailsModal;
