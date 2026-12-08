import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { KycVerifiedBadge } from "@shared/components/kyc-badge";
import MapView from "@/components/map/map-view";

// Exact partner base point; server only returns it once the partner accepted.
const AssignedPartnerMap = ({ bookingId }: { bookingId: string }) => {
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
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
        Your partner
      </p>
      <p className="text-sm font-bold text-slate-800 mb-2">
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
      <MapView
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
    </div>
  );
};

export default AssignedPartnerMap;
