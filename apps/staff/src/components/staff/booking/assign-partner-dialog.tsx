import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, MapPin } from "lucide-react";
import { useState } from "react";

type AssignPartnerDialogProps = {
  bookingId: string;
  onClose: () => void;
};

const AssignPartnerDialog = ({
  bookingId,
  onClose,
}: AssignPartnerDialogProps) => {
  const queryClient = useQueryClient();
  const [partnerId, setPartnerId] = useState<string | null>(null);

  const partnersQuery = useQuery(
    rpc.bookings.listPartnersForRequest.queryOptions({
      input: { id: bookingId },
    }),
  );
  const partners = partnersQuery.data;

  const assignMutation = useMutation(
    rpc.bookings.assign.mutationOptions({
      meta: { successMessage: "Partner assigned successfully" },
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

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-bold text-slate-900">
            Choose a service partner
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-400">
            Partner must already offer every package in this booking.
          </DialogDescription>
        </DialogHeader>

        {partnersQuery.isLoading && (
          <Loader2 size={20} className="mx-auto animate-spin text-slate-400" />
        )}
        {partners?.length === 0 && (
          <p className="text-sm text-slate-500">
            No approved partner offers every package in this booking.
          </p>
        )}

        <ul className="space-y-2">
          {partners?.map((p, index) => {
            const isNearest = index === 0 && p.distanceKm !== null;
            return (
              <li key={p.partnerId}>
                <button
                  type="button"
                  onClick={() => {
                    setPartnerId(p.partnerId);
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition-colors ${
                    partnerId === p.partnerId
                      ? "border-[#ff8f00] bg-orange-50/50"
                      : "border-slate-200 hover:bg-slate-50/70"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2 text-sm font-bold text-slate-900">
                    <span className="flex flex-wrap items-center gap-1.5">
                      <span>{p.fullName}</span>
                      {p.onlineStatus && (
                        <span className="text-[10px] text-emerald-600">
                          ● Online
                        </span>
                      )}
                      {isNearest && (
                        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-extrabold text-[#e67300]">
                          Nearest
                        </span>
                      )}
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-600 tabular-nums">
                      <MapPin size={12} className="text-slate-400" />
                      {p.distanceKm === null
                        ? "No location"
                        : `${p.distanceKm.toFixed(1)} km away`}
                    </span>
                  </span>
                  <span className="mt-1 block text-xs text-slate-500">
                    {p.phone} · ★ {Number(p.averageRating).toFixed(1)} ·{" "}
                    {p.completedJobs} jobs
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <p className="text-[11px] text-slate-400">
          Only approved partners who offer every package are shown.
        </p>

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
          className="w-full rounded-xl bg-[#ff8f00] py-2.5 text-sm font-bold text-white hover:bg-[#e68000] disabled:opacity-50"
        >
          {assignMutation.isPending ? "Assigning..." : "Assign Partner"}
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default AssignPartnerDialog;
