import { BookingStatus } from "@repo/shared/enums";
import { bookingGstLabel } from "@repo/shared/gst";
import BookingPhotos from "@shared/components/booking/booking-photos";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import AssignPartnerDialog from "@/components/staff/booking/assign-partner-dialog";
import {
  formatCurrency,
  formatDateTime,
} from "@/components/staff/booking/booking-format";
import BookingStatusBadge from "@/components/staff/booking/booking-status-badge";
import BookingStatusHistory from "@/components/staff/booking/booking-status-history";
import CancelBookingDialog from "@/components/staff/booking/cancel-booking-dialog";
import PartnerProfileDialog from "@/components/staff/booking/partner-profile-dialog";
import RequestAssignDialog from "@/components/staff/booking/request-assign-dialog";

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
  const [confirmUnassign, setConfirmUnassign] = useState(false);
  const [profilePartnerId, setProfilePartnerId] = useState<string | null>(
    null,
  );

  const queryClient = useQueryClient();
  const unassignMutation = useMutation(
    rpc.bookings.unassign.mutationOptions({
      meta: { successMessage: "Partner removed. Choose a new partner." },
      onSuccess: async () => {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: rpc.bookings.listAll.key() }),
          queryClient.invalidateQueries({
            queryKey: rpc.bookings.getById.queryKey({ input: { id: bookingId } }),
          }),
          queryClient.invalidateQueries({
            queryKey: rpc.bookings.getStatusHistory.queryKey({
              input: { id: bookingId },
            }),
          }),
        ]);
        setShowAssign(true);
      },
    }),
  );

  const bookingQuery = rpc.bookings.getById.queryOptions({
    input: { id: bookingId },
  });
  const { data: booking, isLoading } = useQuery(bookingQuery);

  const canAssign = booking?.status === BookingStatus.pending;
  const canChangePartner =
    booking?.status === BookingStatus.assigned ||
    booking?.status === BookingStatus.accepted;
  const canCancel = booking ? !TERMINAL_STATUSES.has(booking.status) : false;

  return (
    <>
      <Dialog
        open={!showAssign && !showCancel}
        onOpenChange={(open) => {
          if (!open) {
            onClose();
          }
        }}
      >
        <DialogContent className="flex max-h-[92vh] flex-col gap-3 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-bold text-slate-900">
              {booking ? booking.bookingNumber : "Booking Details"}
            </DialogTitle>
            <DialogDescription className="text-sm text-slate-400">
              Full booking timeline and staff actions
            </DialogDescription>
          </DialogHeader>

          {isLoading && (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-slate-400">
              <Loader2 size={20} className="animate-spin stroke-2" />
              <span className="text-xs font-medium">Loading booking...</span>
            </div>
          )}

          {booking && (
            <div className="-mx-4 min-h-0 flex-1 space-y-4 overflow-y-auto px-4">
              <div className="flex items-center justify-between">
                <BookingStatusBadge status={booking.status} />
                <span className="text-xs font-semibold text-slate-400">
                  Scheduled: {formatDateTime(booking.scheduledAt)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3 sm:grid-cols-4">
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

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <InfoBlock
                    label="Customer"
                    value={`${booking.customerName} · ${booking.customerPhone ?? "no phone"} · ${booking.addressLine ?? ""}`}
                  />
                </div>

                {booking.assignedPartnerName !== null &&
                  booking.assignedPartnerName !== undefined && (
                    <div>
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Partner
                      </p>
                      {booking.assignedPartnerId === null ||
                      booking.assignedPartnerId === undefined ? (
                        <p className="rounded-lg border border-slate-100 bg-slate-50/60 p-3 text-sm font-medium text-slate-600">
                          {booking.assignedPartnerName}
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setProfilePartnerId(booking.assignedPartnerId ?? null);
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/60 p-3 text-left text-sm font-semibold text-[#e68000] transition hover:border-amber-200 hover:bg-amber-50"
                        >
                          <span className="truncate underline decoration-dotted underline-offset-4">
                            {booking.assignedPartnerName}
                          </span>
                          <span className="shrink-0 text-[11px] font-bold text-slate-400">
                            View profile →
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                {booking.serviceName !== null &&
                  booking.serviceName !== undefined &&
                  booking.serviceName !== "" && (
                    <InfoBlock label="Service" value={booking.serviceName} />
                  )}
              </div>

              {booking.notes !== "" && booking.notes !== null && (
                <InfoBlock
                  label={
                    booking.serviceName !== null &&
                    booking.serviceName !== undefined &&
                    booking.serviceName !== ""
                      ? "Problem"
                      : "Customer Notes"
                  }
                  value={booking.notes}
                />
              )}

              {booking.cancelReason !== "" && booking.cancelReason !== null && (
                <InfoBlock
                  label="Cancellation Reason"
                  value={booking.cancelReason}
                />
              )}

              {booking.partnerReport !== null && (
                <div className="space-y-2 rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                      Partner Report (before work)
                    </p>
                    {booking.partnerReportSentAt !== null && (
                      <span className="text-[11px] font-semibold text-slate-400">
                        {formatDateTime(booking.partnerReportSentAt)}
                      </span>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap text-sm font-medium text-slate-700">
                    {booking.partnerReport}
                  </p>
                </div>
              )}

              <BookingPhotos
                images={booking.images ?? []}
                issueLabel="Customer photos"
              />

              <BookingStatusHistory bookingId={booking.id} />

              {unassignMutation.isError && (
                <p className="text-xs font-semibold text-red-600">
                  {unassignMutation.error.message}
                </p>
              )}
            </div>
          )}

          {booking && (canAssign || canChangePartner || canCancel) && (
            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3">
              {canAssign && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAssign(true);
                  }}
                  className="rounded-xl bg-[#ff8f00] px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#e68000]"
                >
                  Assign Partner
                </button>
              )}
              {canChangePartner &&
                (confirmUnassign ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={unassignMutation.isPending}
                      onClick={() => {
                        unassignMutation.mutate({ id: booking.id });
                        setConfirmUnassign(false);
                      }}
                      className="rounded-xl bg-[#ff8f00] px-3.5 py-2.5 text-xs font-bold text-white transition-all hover:bg-[#e68000] disabled:opacity-50"
                    >
                      {unassignMutation.isPending
                        ? "Removing…"
                        : "Confirm Change"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmUnassign(false);
                      }}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={unassignMutation.isPending}
                    onClick={() => {
                      setConfirmUnassign(true);
                    }}
                    className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-2.5 text-xs font-bold text-[#e68000] transition-all hover:bg-amber-100 disabled:opacity-50"
                  >
                    Change Partner
                  </button>
                ))}
              {canCancel && (
                <button
                  type="button"
                  onClick={() => {
                    setShowCancel(true);
                  }}
                  className="rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 transition-all hover:bg-red-100"
                >
                  Cancel Booking
                </button>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {showAssign &&
        booking?.serviceSubCategoryId !== null &&
        booking?.serviceSubCategoryId !== undefined && (
          <RequestAssignDialog
            bookingId={bookingId}
            onClose={() => {
              setShowAssign(false);
            }}
          />
        )}

      {showAssign &&
        (booking?.serviceSubCategoryId === null ||
          booking?.serviceSubCategoryId === undefined) && (
          <AssignPartnerDialog
            bookingId={bookingId}
            onClose={() => {
              setShowAssign(false);
            }}
          />
        )}

      {profilePartnerId !== null && (
        <PartnerProfileDialog
          partnerId={profilePartnerId}
          onClose={() => {
            setProfilePartnerId(null);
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
    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
      {label}
    </p>
    <p
      className={`mt-0.5 ${
        emphasize === true
          ? "text-sm font-black text-slate-900"
          : "text-sm font-bold text-slate-700"
      }`}
    >
      {value}
    </p>
  </div>
);

const InfoBlock = ({ label, value }: { label: string; value: string }) => (
  <div>
    <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
      {label}
    </p>
    <p className="rounded-lg border border-slate-100 bg-slate-50/60 p-3 text-sm font-medium text-slate-600">
      {value}
    </p>
  </div>
);

export default BookingDetailsModal;
