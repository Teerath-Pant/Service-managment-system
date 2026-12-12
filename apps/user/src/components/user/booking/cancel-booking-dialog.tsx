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

  const cancelMutation = useMutation(
    rpc.bookings.cancel.mutationOptions({
      meta: { successMessage: "Booking cancelled" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getMyBookings.key(),
        });
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getMyBookingById.key(),
        });
        // A refund shows up in the wallet.
        await queryClient.invalidateQueries({ queryKey: rpc.wallet.key() });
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
    cancelMutation.mutate({ bookingId, reason: reason.trim() });
  };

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
      <DialogContent className="w-[calc(100%-1.5rem)] max-h-[85dvh] overflow-y-auto overflow-x-hidden rounded-2xl p-4 sm:max-w-md sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            Cancel Booking
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            Let us know why — this helps us improve.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="reason"
              className="text-xs font-bold text-slate-600"
            >
              Reason for cancellation
            </Label>
            <Textarea
              id="reason"
              placeholder="E.g. schedule conflict, found another provider..."
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
              }}
              className="text-sm min-h-20"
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
