import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { KycVerifiedBadge } from "@shared/components/kyc-badge";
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
        {data.distanceKm !== null && (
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
              lat: Number(data.latitude),
              lng: Number(data.longitude),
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
