import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Inline-SVG pins avoid Leaflet's default marker images, which break under bundlers.
const pin = (color: string, size = 32) =>
  L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    html: `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${color}" stroke="white" stroke-width="1.5"><path d="M12 22s8-7.2 8-13a8 8 0 1 0-16 0c0 5.8 8 13 8 13z"/><circle cx="12" cy="9" r="3" fill="white" stroke="none"/></svg>`,
  });

export const pins = {
  orange: pin("#ff8f00"),
  blue: pin("#2563eb"),
  slate: pin("#64748b", 26),
  green: pin("#059669"),
};

// Centre of India, shown before a pin exists.
export const DEFAULT_CENTER: [number, number] = [20.5937, 78.9629];
export const OSM_TILES = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
export const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
