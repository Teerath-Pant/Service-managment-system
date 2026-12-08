import { useEffect } from "react";
import { Circle, MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import L from "leaflet";
import { DEFAULT_CENTER, OSM_ATTRIBUTION, OSM_TILES, pins } from "@shared/components/map/leaflet";

export type MapMarker = {
  id: string;
  lat: number;
  lng: number;
  pin: keyof typeof pins;
  label?: string;
  // Blurred locations are drawn as a ~500 m circle on top of the pin.
  blurred?: boolean;
  onClick?: () => void;
};

const FitBounds = ({ markers }: { markers: MapMarker[] }) => {
  const map = useMap();
  useEffect(() => {
    if (markers.length === 0) {
      return;
    }
    const bounds = L.latLngBounds(markers.map((m) => [m.lat, m.lng]));
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
  }, [map, markers]);
  return null;
};

// Read-only map: customer/partner pins, fitted to show all of them.
const MapView = ({
  markers,
  className = "h-64",
}: {
  markers: MapMarker[];
  className?: string;
}) => (
  <MapContainer
    center={markers.length > 0 ? [markers[0].lat, markers[0].lng] : DEFAULT_CENTER}
    zoom={13}
    className={`${className} w-full rounded-xl border border-slate-200 z-0`}
  >
    <TileLayer url={OSM_TILES} attribution={OSM_ATTRIBUTION} />
    <FitBounds markers={markers} />
    {markers.map((m) => (
      <span key={m.id}>
        {m.blurred === true && (
          <Circle
            center={[m.lat, m.lng]}
            radius={500}
            pathOptions={{ color: "#2563eb", weight: 1, fillOpacity: 0.12 }}
          />
        )}
        <Marker
          position={[m.lat, m.lng]}
          icon={pins[m.pin]}
          eventHandlers={{ click: () => m.onClick?.() }}
        >
          {m.label !== undefined && <Tooltip>{m.label}</Tooltip>}
        </Marker>
      </span>
    ))}
  </MapContainer>
);

export default MapView;
