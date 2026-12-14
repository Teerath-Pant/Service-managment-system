import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { KycVerifiedBadge } from "@shared/components/kyc-badge";
import {
  onRealtimeOpen,
  sendRealtime,
  subscribeRealtime,
} from "@shared/lib/realtime";
import type MapViewType from "@/components/map/map-view";

type MapViewComponent = ComponentType<Parameters<typeof MapViewType>[0]>;

// Exact partner base point; server only returns it once the partner accepted.
const AssignedPartnerMap = ({ bookingId }: { bookingId: string }) => {
  const [MapComponent, setMapComponent] = useState<MapViewComponent | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    const load = async () => {
      const mod = await import("@/components/map/map-view");
      if (active) {
        setMapComponent(() => mod.default);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  // The partner's live position while they are on the way or on the job.
  const [live, setLive] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    const stop = subscribeRealtime((message) => {
      if (
        message.type === "partner_location" &&
        message.bookingId === bookingId
      ) {
        setLive({ lat: message.lat, lng: message.lng });
      }
    });
    // Asks for the last known position, now and after every reconnect.
    const stopOpen = onRealtimeOpen(() => {
      sendRealtime({ type: "watch", bookingId });
    });
    return () => {
      stop();
      stopOpen();
    };
  }, [bookingId]);

  const { data } = useQuery(
    rpc.bookings.getAssignedPartnerLocation.queryOptions({
      input: { id: bookingId },
    }),
  );
  if (!data) {
    return null;
  }
  return (
    <div>
      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        Your partner
      </p>
      <p className="mb-2 text-sm font-bold text-slate-800">
        {data.partnerName}
        {data.kycVerified && (
          <span className="ml-2 align-middle">
            <KycVerifiedBadge />
          </span>
        )}
        {live !== null && (
          <span className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            Live
          </span>
        )}
        {live === null && data.distanceKm !== null && (
          <span className="ml-2 text-xs font-semibold text-slate-500">
            {data.distanceKm.toFixed(1)} km away
          </span>
        )}
      </p>
      {MapComponent === null ? (
        <div className="flex h-44 w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-400">
          Loading map…
        </div>
      ) : (
        <MapComponent
          className="h-44"
          markers={[
            {
              id: "partner",
              lat: live?.lat ?? Number(data.latitude),
              lng: live?.lng ?? Number(data.longitude),
              pin: "green",
              label: data.partnerName,
            },
          ]}
        />
      )}
    </div>
  );
};

export default AssignedPartnerMap;
