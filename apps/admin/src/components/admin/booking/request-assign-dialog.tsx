import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { VISITING_CHARGE } from "@repo/shared/service-area";
import { rpc } from "@shared/lib/rpc";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";

type Props = { bookingId: string; onClose: () => void };

// Admin picks who goes to a "describe your problem" request.
const RequestAssignDialog = ({ bookingId, onClose }: Props) => {
  const queryClient = useQueryClient();
  const [partnerId, setPartnerId] = useState<string | null>(null);

  const partnersQuery = useQuery(
    rpc.bookings.listPartnersForRequest.queryOptions({
      input: { id: bookingId },
    }),
  );

  const assignMutation = useMutation(
    rpc.bookings.assign.mutationOptions({
      meta: { successMessage: "Partner assigned. Customer notified." },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.key(),
        });
        onClose();
      },
    }),
  );

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            Choose a service partner
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            The order is approved as soon as you assign. Visiting charge ₹
            {VISITING_CHARGE}.
          </DialogDescription>
        </DialogHeader>

        {partnersQuery.isLoading && (
          <Loader2 size={20} className="mx-auto animate-spin text-slate-400" />
        )}
        {partnersQuery.data?.length === 0 && (
          <p className="text-sm text-slate-500">
            No approved partner has listed this service yet.
          </p>
        )}

        <ul className="space-y-2">
          {partnersQuery.data?.map((p) => (
            <li key={p.partnerId}>
              <button
                type="button"
                onClick={() => {
                  setPartnerId(p.partnerId);
                }}
                className={`w-full text-left border rounded-xl p-3 ${
                  partnerId === p.partnerId
                    ? "border-[#ff8f00] bg-orange-50/50"
                    : "border-slate-200"
                }`}
              >
                <span className="flex justify-between gap-2 text-sm font-bold text-slate-900">
                  <span>
                    {p.fullName}
                    {p.onlineStatus && (
                      <span className="ml-2 text-[10px] text-emerald-600">
                        ● Online
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-slate-500">
                    {p.distanceKm === null
                      ? "No location"
                      : `${p.distanceKm.toFixed(1)} km`}
                  </span>
                </span>
                <span className="block text-xs text-slate-500">
                  {p.phone} · ★ {Number(p.averageRating).toFixed(1)} ·{" "}
                  {p.completedJobs} jobs
                </span>
                <span
                  className={`block text-[11px] font-bold ${p.offersService ? "text-emerald-600" : "text-slate-400"}`}
                >
                  {p.offersService
                    ? "Offers this service"
                    : "Does not list this service"}
                </span>
              </button>
            </li>
          ))}
        </ul>

        {assignMutation.isError && (
          <p className="text-xs font-semibold text-red-600">
            {assignMutation.error.message}
          </p>
        )}

        <button
          type="button"
          disabled={partnerId === null || assignMutation.isPending}
          onClick={() => {
            if (partnerId !== null) {
              assignMutation.mutate({ bookingId, partnerId });
            }
          }}
          className="w-full text-sm font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] disabled:opacity-50 py-2.5 rounded-xl"
        >
          {assignMutation.isPending ? "Assigning..." : "Assign and approve"}
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default RequestAssignDialog;
