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

type Props = { bookingId: string; onClose: () => void };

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
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-bold text-slate-900">
            Choose a service partner
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-400">
            The order is approved as soon as you assign.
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
          {partnersQuery.data?.map((p, index) => {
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
                  <span className="flex justify-between gap-2 text-sm font-bold text-slate-900">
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
                  <span className="block text-xs text-slate-500">
                    {p.phone} · ★ {Number(p.averageRating).toFixed(1)} ·{" "}
                    {p.completedJobs} jobs
                  </span>
                  <span
                    className={`block text-[11px] font-bold ${
                      p.offersService ? "text-emerald-600" : "text-slate-400"
                    }`}
                  >
                    {p.offersService
                      ? "Offers this service"
                      : "Does not list this service"}
                  </span>
                </button>
              </li>
            );
          })}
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
          className="w-full rounded-xl bg-[#ff8f00] py-2.5 text-sm font-bold text-white hover:bg-[#e68000] disabled:opacity-50"
        >
          {assignMutation.isPending ? "Assigning..." : "Assign and approve"}
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default RequestAssignDialog;
