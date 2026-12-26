import { useEffect, useMemo, useRef, useState } from "react";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { Navigation, Route as RouteIcon } from "lucide-react";
import {
  OSM_ATTRIBUTION,
  OSM_TILES,
  pins,
} from "@shared/components/map/leaflet";

type LatLng = { lat: number; lng: number };

type Route = {
  /** Road path from the partner to the customer. */
  path: [number, number][];
  distanceM: number;
  durationS: number;
};

// OSRM's public demo server: no key, but about 1 request a second and no uptime
// promise. Swap `fetchRoute` for your own OSRM or a paid routing API at scale.
const OSRM = "https://router.project-osrm.org/route/v1/driving";
// A new route is asked for only after the partner has moved this far (metres).
const REROUTE_AFTER_M = 150;
// ...and never more often than this.
const MIN_REROUTE_GAP_MS = 15_000;

/** Great-circle distance in metres. */
const distanceM = (a: LatLng, b: LatLng) => {
  const r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r;
  const dLng = (b.lng - a.lng) * r;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(h));
};

const fetchRoute = async (from: LatLng, to: LatLng): Promise<Route> => {
  const url = `${OSRM}/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Routing failed (${response.status})`);
  }
  const body = (await response.json()) as {
    code: string;
    routes?: {
      distance: number;
      duration: number;
      geometry: { coordinates: [number, number][] };
    }[];
  };
  const best = body.routes?.[0];
  if (body.code !== "Ok" || best === undefined) {
    throw new Error("No road route found");
  }
  return {
    // GeoJSON is [lng, lat]; Leaflet wants [lat, lng].
    path: best.geometry.coordinates.map(([lng, lat]) => [lat, lng]),
    distanceM: best.distance,
    durationS: best.duration,
  };
};

const formatDistance = (metres: number) =>
  metres < 1000 ? `${Math.round(metres)} m` : `${(metres / 1000).toFixed(1)} km`;

const formatDuration = (seconds: number) => {
  const minutes = Math.max(1, Math.round(seconds / 60));
  if (minutes < 60) {
    return `${minutes} min`;
  }
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
};

const FitBounds = ({ points }: { points: [number, number][] }) => {
  const map = useMap();
  // Fitted when the set of points first becomes known or the route changes,
  // not on every GPS tick, so the partner can still pan and zoom.
  const key = points.length > 2 ? "route" : String(points.length);
  const fittedFor = useRef("");
  useEffect(() => {
    if (points.length === 0 || fittedFor.current === key) {
      return;
    }
    fittedFor.current = key;
    map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 16 });
  }, [map, points, key]);
  return null;
};

/**
 * After a job is accepted: where the customer is, where the partner is now,
 * the road between them, how far and how long, and a button that opens turn by
 * turn navigation in the phone's maps app (the way delivery apps do).
 */
export default function JobRouteMap({
  customer,
  label,
}: {
  customer: LatLng;
  label: string;
}) {
  const [me, setMe] = useState<LatLng | null>(null);
  const [denied, setDenied] = useState(false);
  const [route, setRoute] = useState<Route | null>(null);
  const [routeFailed, setRouteFailed] = useState(false);
  const lastAsk = useRef<{ from: LatLng; at: number } | null>(null);

  // The partner's own position, live.
  useEffect(() => {
    if (!("geolocation" in navigator)) {
      return () => null;
    }
    const id = navigator.geolocation.watchPosition(
      (position) => {
        setDenied(false);
        setMe({ lat: position.coords.latitude, lng: position.coords.longitude });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setDenied(true);
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20_000 },
    );
    return () => {
      navigator.geolocation.clearWatch(id);
    };
  }, []);

  // A road route from here to the customer; asked again only after real movement.
  useEffect(() => {
    if (me === null) {
      return;
    }
    const previous = lastAsk.current;
    if (
      previous !== null &&
      (distanceM(previous.from, me) < REROUTE_AFTER_M ||
        Date.now() - previous.at < MIN_REROUTE_GAP_MS)
    ) {
      return;
    }
    lastAsk.current = { from: me, at: Date.now() };
    let active = true;
    fetchRoute(me, customer)
      .then((next) => {
        if (active) {
          setRoute(next);
          setRouteFailed(false);
        }
      })
      .catch(() => {
        if (active) {
          setRouteFailed(true);
        }
      });
    return () => {
      active = false;
    };
  }, [me, customer]);

  const straightM = me === null ? null : distanceM(me, customer);
  const points = useMemo<[number, number][]>(() => {
    const customerPoint: [number, number] = [customer.lat, customer.lng];
    if (route !== null) {
      return route.path;
    }
    return me === null ? [customerPoint] : [[me.lat, me.lng], customerPoint];
  }, [route, me, customer]);

  const navigateUrl = `https://www.google.com/maps/dir/?api=1&destination=${customer.lat},${customer.lng}&travelmode=driving`;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
          <RouteIcon size={15} className="text-[#2B49F8]" />
          Route to customer
        </p>
        {(route !== null || straightM !== null) && (
          <span className="text-xs font-bold text-slate-600">
            {route === null
              ? `${formatDistance(straightM ?? 0)} away`
              : `${formatDistance(route.distanceM)} · ${formatDuration(route.durationS)}`}
          </span>
        )}
      </div>

      <MapContainer
        center={[customer.lat, customer.lng]}
        zoom={14}
        className="z-0 h-64 w-full rounded-xl border border-slate-200"
      >
        <TileLayer url={OSM_TILES} attribution={OSM_ATTRIBUTION} />
        <FitBounds points={points} />
        {points.length > 1 && (
          <Polyline
            // Remounted when the road route arrives: Leaflet keeps the old dash style otherwise.
            key={route === null ? "straight" : "road"}
            positions={points}
            pathOptions={
              route === null
                ? { color: "#94a3b8", weight: 3, dashArray: "6 8" }
                : { color: "#2563eb", weight: 5, opacity: 0.85 }
            }
          />
        )}
        <Marker position={[customer.lat, customer.lng]} icon={pins.orange}>
          <Tooltip permanent direction="top" offset={[0, -28]}>
            {label}
          </Tooltip>
        </Marker>
        {me !== null && (
          <CircleMarker
            center={[me.lat, me.lng]}
            radius={8}
            pathOptions={{
              color: "#ffffff",
              weight: 3,
              fillColor: "#2563eb",
              fillOpacity: 1,
            }}
          >
            <Tooltip direction="top">You</Tooltip>
          </CircleMarker>
        )}
      </MapContainer>

      {denied && (
        <p className="text-[11px] font-semibold text-red-500">
          Allow location in your browser to see your position and the route.
        </p>
      )}
      {!denied && me === null && (
        <p className="text-[11px] font-semibold text-slate-400">
          Finding your position…
        </p>
      )}
      {routeFailed && route === null && me !== null && (
        <p className="text-[11px] font-semibold text-amber-600">
          Could not load the road route. Showing a straight line; use Start
          navigation for directions.
        </p>
      )}

      <a
        href={navigateUrl}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-center gap-2 rounded-xl bg-[#2B49F8] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1E37D4] active:scale-[0.99]"
      >
        <Navigation size={15} />
        Start navigation
      </a>
    </div>
  );
}
