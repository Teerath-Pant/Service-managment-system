import BookingPhotos from "@shared/components/booking/booking-photos";
import { PaymentStatus } from "@repo/shared/enums";
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { CheckCircle2, CreditCard, Loader2, PackageSearch } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog";
import BookingStatusBadge from "@/components/user/booking/booking-status-badge";
import {
  formatCurrency,
  formatDateTime,
} from "@/components/user/booking/booking-format";
import AssignedPartnerMap from "@/components/user/booking/assigned-partner-map";
import StartCodeCard from "@/components/user/booking/start-code-card";
import { bookingGstLabel } from "@repo/shared/gst";

type BookingDetailsModalProps = {
  bookingId: string;
  onClose: () => void;
};

const BookingDetailsModal = ({
  bookingId,
  onClose,
}: BookingDetailsModalProps) => {
  const queryClient = useQueryClient();
  const bookingQuery = rpc.bookings.getMyBookingById.queryOptions({
    input: { id: bookingId },
  });
  const { data: booking, isLoading } = useQuery(bookingQuery);

  const paymentsQuery = useQuery({
    ...rpc.payments.forBooking.queryOptions({
      input: { bookingId },
    }),
    enabled: booking !== undefined,
  });

  const payMutation = useMutation(
    rpc.payments.pay.mutationOptions({
      meta: { successMessage: "Payment completed successfully" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.payments.forBooking.queryKey({ input: { bookingId } }),
        });
        await queryClient.invalidateQueries({
          queryKey: bookingQuery.queryKey,
        });
      },
    }),
  );

  const paidPayment = (paymentsQuery.data ?? []).find(
    (p) => p.status === PaymentStatus.success,
  );
  const canPay =
    booking !== undefined &&
    paidPayment === undefined &&
    booking.status !== "cancelled" &&
    booking.status !== "refunded";

  let paymentSubtitle = "Payment not required for this status";
  if (paidPayment !== undefined) {
    const txn =
      paidPayment.gatewayTransactionId === null
        ? ""
        : ` · ${paidPayment.gatewayTransactionId}`;
    paymentSubtitle = `${formatCurrency(paidPayment.amount)} via ${paidPayment.gateway}${txn}`;
  } else if (booking !== undefined && canPay) {
    paymentSubtitle = `Pay ${formatCurrency(booking.totalAmount)} securely`;
  }

  const items = booking?.items ?? [];
  const packageQueries = useQueries({
    queries: items.map((item) => ({
      ...rpc.services.packages.get.queryOptions({
        input: { id: item.packageId },
      }),
      staleTime: 5 * 60_000,
    })),
  });

  const subCategoryId = booking?.serviceSubCategoryId ?? null;
  const { data: subCategory } = useQuery({
    ...rpc.services.subCategories.get.queryOptions({
      input: { id: subCategoryId ?? "" },
    }),
    enabled: subCategoryId !== null && items.length === 0,
    staleTime: 5 * 60_000,
  });

  const packageImageById = new Map<string, string | null>();
  for (const [index, item] of items.entries()) {
    const pkg = packageQueries[index]?.data;
    if (pkg) {
      packageImageById.set(item.packageId, pkg.image ?? null);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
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
          <DialogDescription className="text-slate-500 text-xs sm:text-sm">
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
                <span className="text-xs font-semibold text-slate-600">
                  Scheduled: {formatDateTime(booking.scheduledAt)}
                </span>
              </div>

              {/* Booked Services with Image */}
              {(items.length > 0 || booking.serviceName !== null) && (
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Booked Service{items.length > 1 ? "s" : ""}
                  </p>
                  {items.length > 0 ? (
                    <div className="space-y-2">
                      {items.map((item) => {
                        const imgSrc =
                          packageImageById.get(item.packageId) ?? null;
                        return (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-2.5 sm:p-3"
                          >
                            <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                              {imgSrc !== null && imgSrc !== "" ? (
                                <img
                                  src={imgSrc}
                                  alt={item.packageName}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <PackageSearch className="h-6 w-6 text-slate-300" />
                              )}
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-bold text-slate-900 wrap-break-words">
                                {item.packageName}
                              </p>
                              <p className="mt-0.5 text-xs font-medium text-slate-500">
                                Qty {item.quantity} ·{" "}
                                {formatCurrency(item.unitPrice)} each
                              </p>
                            </div>

                            <p className="shrink-0 text-sm font-extrabold tabular-nums text-slate-900">
                              {formatCurrency(item.totalPrice)}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-white p-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                        {subCategory?.image !== null &&
                        subCategory?.image !== undefined &&
                        subCategory.image !== "" ? (
                          <img
                            src={subCategory.image}
                            alt={booking.serviceName ?? "Service"}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <PackageSearch className="h-6 w-6 text-slate-300" />
                        )}
                      </div>
                      <p className="min-w-0 flex-1 text-sm font-bold text-slate-900 capitalize">
                        {booking.serviceName}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 bg-slate-50/60 border border-slate-100 rounded-xl p-3.5 sm:p-4">
                <InfoRow
                  label="Subtotal"
                  value={formatCurrency(booking.subtotal)}
                />
                <InfoRow
                  label="Coupon discount"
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

              {/* Payment Status & Pay Action */}
              <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        paidPayment === undefined
                          ? "bg-orange-50 text-[#ff8c00]"
                          : "bg-emerald-50 text-emerald-600"
                      }`}
                    >
                      {paidPayment === undefined ? (
                        <CreditCard size={18} />
                      ) : (
                        <CheckCircle2 size={18} />
                      )}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-slate-900">
                        {paidPayment === undefined
                          ? "Online Payment"
                          : "Payment Completed"}
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">
                        {paymentSubtitle}
                      </p>
                    </div>
                  </div>

                  {canPay && (
                    <button
                      type="button"
                      disabled={payMutation.isPending}
                      onClick={() => {
                        payMutation.mutate({ bookingId: booking.id });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#e67e00] disabled:opacity-50"
                    >
                      {payMutation.isPending && (
                        <Loader2 size={13} className="animate-spin" />
                      )}
                      <span>
                        {payMutation.isPending ? "Processing..." : "Pay Now"}
                      </span>
                    </button>
                  )}
                </div>

                {payMutation.isError && (
                  <p className="mt-2 text-xs font-semibold text-rose-600">
                    {payMutation.error.message}
                  </p>
                )}
              </div>

              {booking.status === "partner_arrived" && (
                <StartCodeCard bookingId={booking.id} />
              )}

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
    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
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
    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
      {label}
    </p>
    <p className="text-sm font-medium text-slate-700 bg-slate-50/60 border border-slate-100 rounded-lg p-3 wrap-break-word">
      {value}
    </p>
  </div>
);

export default BookingDetailsModal;
