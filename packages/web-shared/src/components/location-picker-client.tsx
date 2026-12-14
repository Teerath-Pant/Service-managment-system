import { useEffect, useState } from "react";
import { Marker as LeafletMarker } from "leaflet";
import {
  Circle,
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { Crosshair, Loader2, Search } from "lucide-react";
import {
  DEFAULT_CENTER,
  OSM_ATTRIBUTION,
  OSM_TILES,
  pins,
} from "@shared/components/map/leaflet";

export interface LocationPickerValue {
  latitude: string;
  longitude: string;
}

export interface LocationPickerProps {
  value: LocationPickerValue;
  onChange: (value: LocationPickerValue) => void;
  // Draws the service area around the pin (partner profile).
  radiusKm?: number;
  className?: string;
}

const toPoint = ({ latitude, longitude }: LocationPickerValue) => {
  const lat = Number(latitude);
  const lng = Number(longitude);
  return latitude.trim() === "" ||
    longitude.trim() === "" ||
    Number.isNaN(lat) ||
    Number.isNaN(lng)
    ? null
    : ([lat, lng] as [number, number]);
};

const ClickToPlace = ({
  onPick,
}: {
  onPick: (lat: number, lng: number) => void;
}) => {
  useMapEvents({
    click: (e) => {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const FlyTo = ({ point }: { point: [number, number] | null }) => {
  const map = useMap();
  const [lat, lng] = point ?? [];
  useEffect(() => {
    if (lat !== undefined && lng !== undefined) {
      map.flyTo([lat, lng], Math.max(map.getZoom(), 15), { duration: 0.6 });
    }
  }, [map, lat, lng]);
  return null;
};

const LocationPickerClient = ({
  value,
  onChange,
  radiusKm,
  className = "h-64",
}: LocationPickerProps) => {
  const point = toPoint(value);
  const [locating, setLocating] = useState(false);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState("");

  const set = (lat: number, lng: number) => {
    // 6 decimals ≈ 10 cm, plenty and keeps the stored numeric tidy.
    onChange({ latitude: lat.toFixed(6), longitude: lng.toFixed(6) });
  };

  const useCurrent = () => {
    if (navigator.geolocation === undefined) {
      setError("This browser does not support location.");
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        set(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
        if (pos.coords.accuracy > 5000) {
          setError(
            "Location looks inaccurate (desktop/IP based). Drag the pin to the right spot.",
          );
        }
      },
      () => {
        setError(
          "Could not get your location. Allow access or pin it on the map.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 },
    );
  };

  const search = async () => {
    if (query.trim() === "") {
      return;
    }
    setSearching(true);
    setError("");
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
      );
      const json: unknown = await res.json();
      const hit: unknown = Array.isArray(json) ? json[0] : undefined;
      if (
        typeof hit !== "object" ||
        hit === null ||
        !("lat" in hit) ||
        !("lon" in hit)
      ) {
        setError("Place not found. Try a more specific name.");
      } else {
        set(Number(hit.lat), Number(hit.lon));
      }
    } catch {
      setError("Search failed. Pin the location on the map instead.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              void search();
            }
          }}
          placeholder="Search area, landmark or city"
          className="flex-1 min-w-0 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
        <button
          type="button"
          onClick={() => {
            void search();
          }}
          disabled={searching}
          className="rounded-xl bg-slate-100 px-3 text-slate-600 hover:bg-slate-200 disabled:opacity-50"
          aria-label="Search place"
        >
          {searching ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Search size={15} />
          )}
        </button>
      </div>

      <MapContainer
        center={point ?? DEFAULT_CENTER}
        zoom={point === null ? 4 : 15}
        className={`${className} z-0 w-full rounded-xl border border-slate-200`}
      >
        <TileLayer url={OSM_TILES} attribution={OSM_ATTRIBUTION} />
        <ClickToPlace onPick={set} />
        <FlyTo point={point} />
        {point !== null && (
          <>
            {radiusKm !== undefined && (
              <Circle
                center={point}
                radius={radiusKm * 1000}
                pathOptions={{
                  color: "#ff8f00",
                  weight: 1.5,
                  fillOpacity: 0.1,
                }}
              />
            )}
            <Marker
              position={point}
              icon={pins.orange}
              draggable
              eventHandlers={{
                dragend: (e) => {
                  const marker: unknown = e.target;
                  if (marker instanceof LeafletMarker) {
                    const { lat, lng } = marker.getLatLng();
                    set(lat, lng);
                  }
                },
              }}
            />
          </>
        )}
      </MapContainer>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <p className="text-xs font-medium text-slate-600">
          {point === null
            ? "Tap the map to drop a pin, search, or use your current location."
            : "Drag the pin or tap the map to adjust."}
        </p>

        <button
          type="button"
          onClick={useCurrent}
          disabled={locating}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-orange-50 px-3.5 py-2 text-xs font-semibold text-orange-600 transition hover:bg-orange-100 disabled:opacity-50 cursor-pointer"
        >
          <Crosshair size={14} className={locating ? "animate-spin" : ""} />
          {locating ? "Locating..." : "Use my current location"}
        </button>
      </div>

      {error !== "" && (
        <p className="text-xs font-medium text-red-500">{error}</p>
      )}
    </div>
  );
};

export default LocationPickerClient;
