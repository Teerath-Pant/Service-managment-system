import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, MapPin, Star } from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { KycVerifiedBadge } from "@shared/components/kyc-badge";
import MapView from "@/components/map/map-view";
import type { MapMarker } from "@/components/map/map-view";

type Props = { bookingId: string; addressId: string; onClose: () => void };

const ChoosePartnerDialog = ({ bookingId, addressId, onClose }: Props) => {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<string | null>(null);

  const partnersQuery = useQuery(
    rpc.bookings.listAvailablePartners.queryOptions({ input: { bookingId } }),
  );
  const addressQuery = useQuery(
    rpc.addresses.get.queryOptions({ input: { id: addressId } }),
  );

  const chooseMutation = useMutation(
    rpc.bookings.choosePartner.mutationOptions({
      meta: { successMessage: "Request sent to partner" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getMyBookings.key(),
        });
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getMyBookingById.key(),
        });
        onClose();
      },
    }),
  );

  const partners = partnersQuery.data;
  const address = addressQuery.data;

  const markers = useMemo<MapMarker[]>(() => {
    const list: MapMarker[] = [];
    if (address) {
      list.push({
        id: "me",
        lat: Number(address.latitude),
        lng: Number(address.longitude),
        pin: "orange",
        label: "Your address",
      });
    }
    for (const p of partners ?? []) {
      list.push({
        id: p.partnerId,
        lat: Number(p.approxLatitude),
        lng: Number(p.approxLongitude),
        pin: selected === p.partnerId ? "green" : "blue",
        label: `${p.fullName} · ${p.distanceKm.toFixed(1)} km`,
        blurred: true,
        onClick: () => {
          setSelected(p.partnerId);
        },
      });
    }
    return list;
  }, [address, partners, selected]);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            Choose a partner
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            Partners near your address. Exact location is shared only after they
            accept.
          </DialogDescription>
        </DialogHeader>

        {(partnersQuery.isLoading || addressQuery.isLoading) && (
          <div className="flex justify-center py-10 text-slate-400">
            <Loader2 size={20} className="animate-spin" />
          </div>
        )}

        {partnersQuery.isError && (
          <p className="text-sm font-semibold text-red-600">
            {partnersQuery.error.message}
          </p>
        )}

        {partners?.length === 0 && (
          <p className="text-sm text-slate-500 text-center py-8">
            No partners available within range of this address right now.
          </p>
        )}

        {partners !== undefined && partners.length > 0 && (
          <div className="space-y-4">
            <MapView markers={markers} className="h-56" />

            <ul className="space-y-2">
              {partners.map((p) => (
                <li key={p.partnerId}>
                  <button
                    type="button"
                    aria-label={`Select ${p.fullName}`}
                    onClick={() => {
                      setSelected(p.partnerId);
                    }}
                    className={`w-full text-left border rounded-xl p-3 transition ${
                      selected === p.partnerId
                        ? "border-[#ff8f00] bg-orange-50/50"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">
                        {p.fullName}
                        {p.kycVerified && (
                          <span className="ml-2 align-middle">
                            <KycVerifiedBadge />
                          </span>
                        )}
                        {p.onlineStatus && (
                          <span className="ml-2 text-[10px] font-bold text-emerald-600">
                            ● Online
                          </span>
                        )}
                      </p>
                      <span className="flex items-center gap-1 text-xs font-bold text-slate-600">
                        <MapPin size={12} className="text-[#ff8f00]" />
                        {p.distanceKm.toFixed(1)} km
                      </span>
                    </div>
                    <p className="mt-1 flex items-center gap-3 text-xs font-medium text-slate-500">
                      <span className="flex items-center gap-1">
                        <Star size={12} className="text-amber-500 fill-amber-500" />
                        {Number(p.averageRating).toFixed(1)} ({p.totalReviews})
                      </span>
                      <span>{p.completedJobs} jobs</span>
                      <span>{p.experienceYears} yrs exp</span>
                    </p>
                  </button>
                </li>
              ))}
            </ul>

            {chooseMutation.isError && (
              <p className="text-xs font-semibold text-red-600">
                {chooseMutation.error.message}
              </p>
            )}

            <button
              type="button"
              disabled={selected === null || chooseMutation.isPending}
              onClick={() => {
                if (selected !== null) {
                  chooseMutation.mutate({ bookingId, partnerId: selected });
                }
              }}
              className="w-full text-sm font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] disabled:opacity-50 py-2.5 rounded-xl transition"
            >
              {chooseMutation.isPending ? "Sending..." : "Send request"}
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ChoosePartnerDialog;
