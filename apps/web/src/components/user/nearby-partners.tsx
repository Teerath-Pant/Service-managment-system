import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Navigation, Star, Wrench } from "lucide-react";
import { rpc } from "@/lib/rpc";
import { KycVerifiedBadge } from "@/components/kyc-badge";
import LocationPicker from "@/components/location-picker";

type Props = {
  subCategoryId: string;
  subCategoryName: string;
  onBack: () => void;
  onViewPackages: () => void;
};

type Point = { latitude: number; longitude: number };

// The radar stays up at least this long, so a fast response doesn't just flash.
const MIN_SEARCH_MS = 2500;

const Radar = ({ text }: { text: string }) => (
  <div className="flex flex-col items-center gap-6 py-8" role="status">
    <div className="relative flex h-40 w-40 items-center justify-center">
      <span className="absolute inset-0 rounded-full bg-orange-400/20 animate-ping" />
      <span className="absolute inset-6 rounded-full bg-orange-400/30 animate-ping [animation-delay:300ms]" />
      <span className="absolute inset-0 rounded-full border border-orange-200" />
      <span className="absolute inset-8 rounded-full border border-orange-300" />
      <span className="absolute inset-0 rounded-full animate-spin [animation-duration:2s] bg-[conic-gradient(from_0deg,transparent_270deg,rgba(255,140,0,0.45))]" />
      <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#ff8c00] text-white shadow-lg">
        <Wrench size={24} />
      </span>
    </div>
    <p className="text-sm font-semibold text-slate-600 text-center">{text}</p>
  </div>
);

const NearbyPartners = ({
  subCategoryId,
  subCategoryName,
  onBack,
  onViewPackages,
}: Props) => {
  const [point, setPoint] = useState<Point | null>(null);
  const [locationError, setLocationError] = useState("");
  const [animating, setAnimating] = useState(false);
  const [pin, setPin] = useState({ latitude: "", longitude: "" });

  const search = useCallback((next: Point) => {
    setLocationError("");
    setPoint(next);
    setAnimating(true);
  }, []);

  const locate = useCallback(() => {
    setLocationError("");
    if (navigator.geolocation === undefined) {
      setLocationError("This browser does not support location.");
      return;
    }
    const request = (highAccuracy: boolean) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          search({
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          });
        },
        (error) => {
          if (error.code === error.PERMISSION_DENIED) {
            setLocationError("Location permission is blocked for this site.");
          } else if (highAccuracy) {
            // Desktops often have no GPS; a network-based fix may still work.
            request(false);
          } else {
            setLocationError(
              "Your device could not find its location. Check that location services are on.",
            );
          }
        },
        {
          enableHighAccuracy: highAccuracy,
          timeout: 10_000,
          maximumAge: 60_000,
        },
      );
    };
    request(true);
  }, [search]);

  useEffect(() => {
    locate();
  }, [locate]);

  useEffect(() => {
    if (!animating) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setAnimating(false);
    }, MIN_SEARCH_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [animating]);

  const partnersQuery = useQuery(
    rpc.bookings.listNearbyPartners.queryOptions({
      input: {
        subCategoryId,
        latitude: point?.latitude ?? 0,
        longitude: point?.longitude ?? 0,
      },
      enabled: point !== null,
    }),
  );
  const partners = partnersQuery.data;
  const searching = animating || partnersQuery.isLoading;

  let content: React.ReactNode;

  if (locationError !== "" && point === null) {
    content = (
      <div className="space-y-3">
        <p className="text-sm font-semibold text-red-600">
          {locationError} Allow location access, or pin your spot on the map.
        </p>
        <button
          type="button"
          onClick={locate}
          className="w-full text-sm font-bold text-orange-600 bg-orange-50 hover:bg-orange-100 py-2.5 rounded-xl"
        >
          Try again
        </button>
        <LocationPicker value={pin} onChange={setPin} className="h-48" />
        <button
          type="button"
          disabled={pin.latitude === ""}
          onClick={() => {
            search({
              latitude: Number(pin.latitude),
              longitude: Number(pin.longitude),
            });
          }}
          className="w-full text-sm font-bold text-white bg-[#ff8c00] hover:bg-orange-600 disabled:opacity-50 py-2.5 rounded-xl"
        >
          Search here
        </button>
      </div>
    );
  } else if (point === null) {
    content = <Radar text="Please allow location access..." />;
  } else if (searching) {
    content = <Radar text="Searching for servicemen near you..." />;
  } else if (partnersQuery.isError) {
    content = (
      <p className="text-sm font-semibold text-red-600 py-6 text-center">
        {partnersQuery.error.message}
      </p>
    );
  } else if (partners === undefined || partners.length === 0) {
    content = (
      <p className="text-sm text-slate-500 text-center py-8">
        No servicemen found near your location for this service yet.
      </p>
    );
  } else {
    content = (
      <div className="space-y-3">
        <p className="text-xs font-semibold text-slate-500">
          {partners.length} found near you
        </p>
        <ul className="space-y-3">
          {partners.map((p) => (
            <li
              key={p.partnerId}
              className="border border-slate-200 rounded-xl p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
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
                <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-slate-600">
                  <MapPin size={12} className="text-[#ff8c00]" />~
                  {p.distanceKm.toFixed(1)} km
                </span>
              </div>
              <p className="flex items-center gap-3 text-xs font-medium text-slate-500">
                <span className="flex items-center gap-1">
                  <Star size={12} className="text-amber-500 fill-amber-500" />
                  {Number(p.averageRating).toFixed(1)} ({p.totalReviews})
                </span>
                <span>{p.completedJobs} jobs</span>
                <span>{p.experienceYears} yrs exp</span>
              </p>
              <ul className="border-t border-slate-100 pt-2 space-y-1">
                {p.services.map((s) => (
                  <li
                    key={s.packageId}
                    className="flex justify-between gap-3 text-xs text-slate-600"
                  >
                    <span>{s.packageName}</span>
                    <span className="font-bold text-slate-900">₹{s.price}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="text-[11px] text-slate-400">
          Prices shown are each serviceman&apos;s rate. Your bill is currently
          calculated from the package price at booking.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 pr-8">
        <button type="button" onClick={onBack} aria-label="Back">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-bold">{subCategoryName}</h2>
      </div>

      {content}

      {point !== null && !searching && (
        <button
          type="button"
          onClick={() => {
            setPoint(null);
            locate();
          }}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-500"
        >
          <Navigation size={12} /> Search again
        </button>
      )}

      <button
        type="button"
        onClick={onViewPackages}
        className="w-full text-sm font-bold text-white bg-[#ff8c00] hover:bg-orange-600 py-2.5 rounded-xl"
      >
        View packages &amp; book
      </button>
    </div>
  );
};

export default NearbyPartners;
