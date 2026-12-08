import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog";
import { Label } from "@shared/components/ui/label";
import { Input } from "@shared/components/ui/input";
import { Textarea } from "@shared/components/ui/textarea";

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
        await queryClient.invalidateQueries({
          // no `input` here on purpose — see AssignPartnerDialog for why.
          queryKey: rpc.bookings.listAll.key(),
        });
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getById.queryKey({ input: { id: bookingId } }),
        });
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getStatusHistory.queryKey({
            input: { id: bookingId },
          }),
        });
        onClose();
      },
    }),
  );

  // eslint-disable-next-line typescript/no-deprecated
  const handleSubmit = (event: React.FormEvent) => {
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
        // !open && onClose();
        if(!open) {onClose();}
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            Cancel Booking
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            This action moves the booking to a terminal cancelled state.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="reason"
              className="text-xs font-bold text-slate-600"
            >
              Reason
            </Label>
            <Textarea
              id="reason"
              placeholder="Why is this booking being cancelled?"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
              }}
              className="text-sm min-h-20"
            />
          </div>

          <div className="space-y-1.5">
            <Label
              htmlFor="refundAmount"
              className="text-xs font-bold text-slate-600"
            >
              Refund Amount (optional)
            </Label>
            <Input
              id="refundAmount"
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
              className="text-xs font-bold text-slate-500 hover:text-slate-700 px-4 py-2.5 rounded-xl transition-all"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={cancelMutation.isPending || !reason.trim()}
              className="flex items-center gap-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50 px-4 py-2.5 rounded-xl transition-all"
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
