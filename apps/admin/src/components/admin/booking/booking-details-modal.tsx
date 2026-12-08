import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Loader2 } from "lucide-react";
import { BookingStatus } from "@repo/shared/enums";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog";
import BookingStatusBadge from "@/components/admin/booking/booking-status-badge";
import BookingStatusHistory from "@/components/admin/booking/booking-status-history";
import AssignPartnerDialog from "@/components/admin/booking/assign-partner-dialog";
import RequestAssignDialog from "@/components/admin/booking/request-assign-dialog";
import CancelBookingDialog from "@/components/admin/booking/cancel-booking-dialog";
import { formatCurrency, formatDateTime } from "@/components/admin/booking/booking-format";

// const TERMINAL_STATUSES: BookingStatus[] = new Set([
//   BookingStatus.cancelled,
//   BookingStatus.refunded,
// ]);

const TERMINAL_STATUSES = new Set<BookingStatus>([
  BookingStatus.cancelled,
  BookingStatus.refunded,
]);

type BookingDetailsModalProps = {
  bookingId: string;
  onClose: () => void;
};

const BookingDetailsModal = ({
  bookingId,
  onClose,
}: BookingDetailsModalProps) => {
  const [showAssign, setShowAssign] = useState(false);
  const [showCancel, setShowCancel] = useState(false);

  const bookingQuery = rpc.bookings.getById.queryOptions({
    input: { id: bookingId },
  });
  const { data: booking, isLoading } = useQuery(bookingQuery);

  const canAssign = booking?.status === BookingStatus.pending;
  // const canCancel = booking && !TERMINAL_STATUSES.has(booking.status);
  const canCancel = booking ? !TERMINAL_STATUSES.has(booking.status) : false;

  return (
    <>
      <Dialog
        open={!showAssign && !showCancel}
        onOpenChange={(open) => {
          // !open && onClose();
          if (!open) {
          onClose();
        }
        }}
      >
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-slate-900 font-bold">
              {booking ? booking.bookingNumber : "Booking Details"}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-sm">
              Full booking timeline and admin actions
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
                <InfoRow
                  label="Tax"
                  value={formatCurrency(booking.taxAmount)}
                />
                <InfoRow
                  label="Total"
                  value={formatCurrency(booking.totalAmount)}
                  emphasize
                />
              </div>

              <InfoBlock
                label="Customer"
                value={`${booking.customerName} · ${booking.customerPhone ?? "no phone"} · ${booking.addressLine ?? ""}`}
              />

              {booking.serviceName && (
                <InfoBlock label="Service" value={booking.serviceName} />
              )}

              {booking.notes!=="" && booking.notes !== null && (
                <InfoBlock
                  label={booking.serviceName ? "Problem" : "Customer Notes"}
                  value={booking.notes}
                />
              )}

              {booking.cancelReason!=="" && booking.cancelReason !== null && (
                <InfoBlock
                  label="Cancellation Reason"
                  value={booking.cancelReason}
                />
              )}

              <BookingStatusHistory bookingId={booking.id} />

              {(canAssign || canCancel) && (
                <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
                  {canAssign && (
                    <button
                      onClick={() => {
                        setShowAssign(true);
                      }}
                      className="text-xs font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] px-4 py-2.5 rounded-xl transition-all"
                    >
                      Assign Partner
                    </button>
                  )}
                  {canCancel && (
                    <button
                      onClick={() => {
                        setShowCancel(true);
                      }}
                      className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 px-4 py-2.5 rounded-xl transition-all"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {showAssign && booking?.serviceSubCategoryId && (
        <RequestAssignDialog
          bookingId={bookingId}
          onClose={() => {
            setShowAssign(false);
          }}
        />
      )}

      {showAssign && !booking?.serviceSubCategoryId && (
        <AssignPartnerDialog
          bookingId={bookingId}
          onClose={() => {
            setShowAssign(false);
          }}
        />
      )}

      {showCancel && (
        <CancelBookingDialog
          bookingId={bookingId}
          onClose={() => {
            setShowCancel(false);
          }}
        />
      )}
    </>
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
      className={`mt-0.5 ${emphasize === true ? "text-sm font-black text-slate-900" : "text-sm font-bold text-slate-700"}`}
      // className={`mt-0.5 ${emphasize!==null && emphasize ? "text-sm font-black text-slate-900" : "text-sm font-bold text-slate-700"}`}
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
