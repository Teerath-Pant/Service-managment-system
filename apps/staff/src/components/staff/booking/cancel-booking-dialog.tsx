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
import { Loader2 } from "lucide-react";
import { useState } from "react";
import type { SyntheticEvent } from "react";

type CancelBookingDialogProps = {
  bookingId: string;
  onClose: () => void;
};

const CancelBookingDialog = ({
  bookingId,
  onClose,
}: CancelBookingDialogProps) => {
  const queryClient = useQueryClient();
  const [reason, setReason] = useState("");
  const [refundAmount, setRefundAmount] = useState("");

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
        ]);
        onClose();
      },
    }),
  );

  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reason.trim()) {
      return;
    }
    cancelMutation.mutate({
      bookingId,
      reason: reason.trim(),
      ...(refundAmount.trim() ? { refundAmount: refundAmount.trim() } : {}),
    });
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-bold text-slate-900">
            Cancel Booking
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-400">
            This action moves the booking to a terminal cancelled state.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="cancel-reason"
              className="text-xs font-bold text-slate-600"
            >
              Reason
            </Label>
            <Textarea
              id="cancel-reason"
              placeholder="Why is this booking being cancelled?"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
              }}
              className="min-h-20 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="refund-amount"
              className="text-xs font-bold text-slate-600"
            >
              Refund Amount (optional)
            </Label>
            <Input
              id="refund-amount"
              type="number"
              min="0"
              step="0.01"
              placeholder="0.00"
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
              disabled={cancelMutation.isPending || !reason.trim()}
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
