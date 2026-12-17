import type { PaymentStatus } from "@repo/shared/enums";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { Input } from "@shared/components/ui/input";
import { Label } from "@shared/components/ui/label";
import { Textarea } from "@shared/components/ui/textarea";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";

type CancelBookingDialogProps = {
  bookingId: string;
  totalAmount?: string;
  paymentStatus?: PaymentStatus | null;
  paymentGateway?: string | null;
  onClose: () => void;
};

const QUICK_REASONS = [
  "Customer requested cancellation via call",
  "No partner available for requested time slot",
  "Duplicate booking placed by customer",
  "Service outside serviceable area / pincode",
];

const MIN_REASON_LENGTH = 10;

const CancelBookingDialog = ({
  bookingId,
  totalAmount,
  paymentStatus,
  paymentGateway,
  onClose,
}: CancelBookingDialogProps) => {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [refundAmount, setRefundAmount] = useState("");
  const [reasonTouched, setReasonTouched] = useState(false);

  const trimmedReason = reason.trim();
  const isReasonValid = trimmedReason.length >= MIN_REASON_LENGTH;

  const cancelMutation = useMutation(
    rpc.bookings.adminCancel.mutationOptions({
      meta: { successMessage: "Booking cancelled" },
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
          queryClient.invalidateQueries({ queryKey: rpc.dashboard.key() }),
        ]);
        onClose();
      },
    }),
  );

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setReasonTouched(true);
    if (!isReasonValid) {
      return;
    }
    const trimmedRefund = refundAmount.trim();
    cancelMutation.mutate({
      bookingId,
      reason: trimmedReason,
      ...(trimmedRefund === "" ? {} : { refundAmount: trimmedRefund }),
    });
  };

  let paymentNote =
    "If paid via customer wallet, the wallet amount is credited back automatically. If paid via online gateway, Super Admin / Finance processes the gateway refund manually.";
  if (paymentStatus === "success" && paymentGateway !== "wallet") {
    paymentNote = `Customer paid via ${paymentGateway ?? "payment gateway"}. Recorded refund amount will be queued for Super Admin / Finance gateway settlement; any wallet portion refunds automatically.`;
  } else if (paymentStatus === "pending" || paymentStatus === "failed") {
    paymentNote =
      "Payment is not settled yet (pending/failed). Any wallet hold or partner earning hold is reversed automatically upon cancellation.";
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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-bold text-slate-900">
            Cancel Booking
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-400">
            Moves the booking to a terminal cancelled state and reverses any
            partner/franchise earning hold.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
            <div className="flex items-start gap-2">
              <AlertTriangle
                size={15}
                className="mt-0.5 shrink-0 text-amber-600"
              />
              <div className="space-y-1">
                <p className="font-bold">
                  Refund &amp; Settlement Responsibility
                  {totalAmount === undefined
                    ? ""
                    : ` · Total ₹${Number(totalAmount).toLocaleString("en-IN")}`}
                </p>
                <p className="leading-relaxed text-amber-800">{paymentNote}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="cancel-reason"
                className="text-xs font-bold text-slate-600"
              >
                Cancellation Reason (required, min {MIN_REASON_LENGTH} chars)
              </Label>
              <span
                className={`text-[11px] font-semibold tabular-nums ${
                  isReasonValid ? "text-emerald-600" : "text-slate-400"
                }`}
              >
                {trimmedReason.length}/{MIN_REASON_LENGTH}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_REASONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setReason(preset);
                    setReasonTouched(true);
                  }}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#e67300]"
                >
                  {preset}
                </button>
              ))}
            </div>

            <Textarea
              id="cancel-reason"
              placeholder="Explain why this booking is being cancelled..."
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
              }}
              onBlur={() => {
                setReasonTouched(true);
              }}
              className="min-h-20 text-sm"
            />
            {reasonTouched && !isReasonValid && (
              <p className="text-xs font-semibold text-rose-600">
                Please enter at least {MIN_REASON_LENGTH} characters so the
                customer, partner, and audit log have a clear reason.
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="refund-amount"
              className="text-xs font-bold text-slate-600"
            >
              Recorded Refund Amount (optional, in ₹)
            </Label>
            <Input
              id="refund-amount"
              type="number"
              min="0"
              step="0.01"
              placeholder={totalAmount ?? "0.00"}
              value={refundAmount}
              onChange={(event) => {
                setRefundAmount(event.target.value);
              }}
              className="text-sm"
            />
          </div>

          {cancelMutation.isError && (
            <p className="text-xs font-semibold text-red-600">
              {cancelMutation.error.message}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-xs font-bold text-slate-500 transition-all hover:text-slate-700"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={cancelMutation.isPending || !isReasonValid}
              className="flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white transition-all hover:bg-red-700 disabled:opacity-50"
            >
              {cancelMutation.isPending && (
                <Loader2 size={13} className="animate-spin" />
              )}
              <span>Confirm Cancel</span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CancelBookingDialog;
