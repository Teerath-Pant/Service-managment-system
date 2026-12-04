// import { useEffect, useState } from "react";
// import { Crosshair, Loader2, MapPin } from "lucide-react";

// export interface LocationPickerValue {
//   latitude: string;
//   longitude: string;
// }

// interface LocationPickerProps {
//   value: LocationPickerValue;
//   onChange: (value: LocationPickerValue) => void;
//   allowManualInput?: boolean;
// }

// interface NominatimReverseGeocodeResponse {
//   display_name?: string;
// }
// const LocationPicker = ({
//   value,
//   onChange,
//   allowManualInput = true,
// }: LocationPickerProps) => {
//   const { latitude, longitude } = value;
//   const [_placeName, setPlaceName] = useState("");
//   const [_geocodingLoading, setGeocodingLoading] = useState(false);
//   const [locating, setLocating] = useState(false);
//   const [error, setError] = useState("");

//   const hasLocation =
//     latitude !== "" &&
//     longitude !== "" &&
//     !Number.isNaN(Number(latitude)) &&
//     !Number.isNaN(Number(longitude));

//   useEffect(() => {
//     if (!hasLocation) {
//       setPlaceName("");
//       return;
//     }
//     const lat = Number(latitude);
//     const lng = Number(longitude);
//     let cancelled = false;

//     setGeocodingLoading(true);
//     fetch(
//       `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1&accept-language=en`,
//     )
//       .then(
//         async (res): Promise<NominatimReverseGeocodeResponse> =>
//           await (res.json() as Promise<NominatimReverseGeocodeResponse>),
//       )
//       .then((data) => {
//         if (!cancelled) {
//           setPlaceName(data.display_name ?? "");
//         }
//       })
//       .catch(() => {
//         if (!cancelled) {
//           setPlaceName("");
//         }
//       })
//       .finally(() => {
//         if (!cancelled) {
//           setGeocodingLoading(false);
//         }
//       });

//     return () => {
//       cancelled = true;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [latitude, longitude]);

//   const handleUseCurrentLocation = () => {
//     if (navigator.geolocation === undefined) {
//       setError("Geolocation not supported by this browser");
//       return;
//     }
//     setLocating(true);
//     setError("");
//     navigator.geolocation.getCurrentPosition(
//       (pos) => {
//         onChange({
//           latitude: pos.coords.latitude.toString(),
//           longitude: pos.coords.longitude.toString(),
//         });
//         setLocating(false);

//         if (pos.coords.accuracy > 5000) {
//           setError(
//             `Location accuracy is low (~${Math.round(pos.coords.accuracy / 1000)}km off). Try on a mobile device with GPS, or set the pin manually.`,
//           );
//         }
//       },
//       () => {
//         setError("Could not fetch current location");
//         setLocating(false);
//       },
//       {
//         enableHighAccuracy: true,
//         timeout: 10_000,
//         maximumAge: 0,
//       },
//     );
//   };

//   const mapSrc = hasLocation
//     ? (() => {
//         const lat = Number(latitude);
//         const lng = Number(longitude);
//         const delta = 0.01;
//         const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
//         return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&marker=${lat},${lng}&layer=mapnik`;
//       })()
//     : null;

//   return (
//     <div className="space-y-3">
//       <div className="w-full h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center">
//         {mapSrc === null ? (
//           <div className="flex flex-col items-center gap-1.5 text-slate-300">
//             <MapPin size={28} />
//             <span className="text-xs font-medium text-slate-400">
//               No location set yet
//             </span>
//           </div>
//         ) : (
//           <iframe
//             title="Location preview"
//             src={mapSrc}
//             className="w-full h-full border-0"
//             loading="lazy"
//           />
//         )}
//       </div>

//       <button
//         type="button"
//         onClick={handleUseCurrentLocation}
//         disabled={locating}
//         className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-orange-600 bg-orange-50 hover:bg-orange-100 py-2.5 rounded-xl transition disabled:opacity-50"
//       >
//         <Crosshair size={14} className={locating ? "animate-spin" : ""} />
//         {locating ? "Locating..." : "Use Current Location"}
//       </button>

//       {allowManualInput && (
//         <div className="grid grid-cols-2 gap-2">
//           <input
//             type="text"
//             placeholder="Latitude"
//             value={latitude}
//             onChange={(e) => {
//               onChange({ latitude: e.target.value, longitude });
//             }}
//             className="text-sm font-medium bg-slate-50/50 px-3 py-2 rounded-xl border border-slate-200"
//           />
//           <input
//             type="text"
//             placeholder="Longitude"
//             value={longitude}
//             onChange={(e) => {
//               onChange({ latitude, longitude: e.target.value });
//             }}
//             className="text-sm font-medium bg-slate-50/50 px-3 py-2 rounded-xl border border-slate-200"
//           />
//         </div>
//       )}

//       {error && <p className="text-red-500 text-xs font-medium">{error}</p>}
//     </div>
//   );
// };

// export default LocationPicker;

import { useEffect, useState } from "react";
import { Crosshair, MapPin } from "lucide-react";

export interface LocationPickerValue {
  latitude: string;
  longitude: string;
}

interface LocationPickerProps {
  value: LocationPickerValue;
  onChange: (value: LocationPickerValue) => void;
  allowManualInput?: boolean;
}

interface NominatimReverseGeocodeResponse {
  display_name?: string;
}

const isNominatimResponse = (
  value: unknown,
): value is NominatimReverseGeocodeResponse =>
  typeof value === "object" && value !== null;

const LocationPicker = ({
  value,
  onChange,
  allowManualInput = true,
}: LocationPickerProps) => {
  const { latitude, longitude } = value;
  const [_placeName, setPlaceName] = useState("");
  const [_geocodingLoading, setGeocodingLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  const hasLocation =
    latitude !== "" &&
    longitude !== "" &&
    !Number.isNaN(Number(latitude)) &&
    !Number.isNaN(Number(longitude));

  useEffect(() => {
    let cancelled = false;

    if (!hasLocation) {
      setPlaceName("");
      return () => {
        cancelled = true;
      };
    }

    const lat = Number(latitude);
    const lng = Number(longitude);

    const fetchPlaceName = async () => {
      setGeocodingLoading(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1&accept-language=en`,
        );
        const json: unknown = await res.json();
        const data = isNominatimResponse(json) ? json : {};
        if (!cancelled) {
          setPlaceName(data.display_name ?? "");
        }
      } catch {
        if (!cancelled) {
          setPlaceName("");
        }
      } finally {
        if (!cancelled) {
          setGeocodingLoading(false);
        }
      }
    };

    void fetchPlaceName();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latitude, longitude]);

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation === undefined) {
      setError("Geolocation not supported by this browser");
      return;
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({
          latitude: pos.coords.latitude.toString(),
          longitude: pos.coords.longitude.toString(),
        });
        setLocating(false);

        if (pos.coords.accuracy > 5000) {
          setError(
            `Location accuracy is low (~${Math.round(pos.coords.accuracy / 1000)}km off). Try on a mobile device with GPS, or set the pin manually.`,
          );
        }
      },
      () => {
        setError("Could not fetch current location");
        setLocating(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10_000,
        maximumAge: 0,
      },
    );
  };

  const mapSrc = hasLocation
    ? (() => {
        const lat = Number(latitude);
        const lng = Number(longitude);
        const delta = 0.01;
        const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
        return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&marker=${lat},${lng}&layer=mapnik`;
      })()
    : null;

  return (
    <div className="space-y-3">
      <div className="w-full h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center">
        {mapSrc === null ? (
          <div className="flex flex-col items-center gap-1.5 text-slate-300">
            <MapPin size={28} />
            <span className="text-xs font-medium text-slate-400">
              No location set yet
            </span>
          </div>
        ) : (
          <iframe
            title="Location preview"
            src={mapSrc}
            className="w-full h-full border-0"
            loading="lazy"
          />
        )}
      </div>

      <button
        type="button"
        onClick={handleUseCurrentLocation}
        disabled={locating}
        className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-orange-600 bg-orange-50 hover:bg-orange-100 py-2.5 rounded-xl transition disabled:opacity-50"
      >
        <Crosshair size={14} className={locating ? "animate-spin" : ""} />
        {locating ? "Locating..." : "Use Current Location"}
      </button>

      {allowManualInput && (
        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Latitude"
            value={latitude}
            onChange={(e) => {
              onChange({ latitude: e.target.value, longitude });
            }}
            className="text-sm font-medium bg-slate-50/50 px-3 py-2 rounded-xl border border-slate-200"
          />
          <input
            type="text"
            placeholder="Longitude"
            value={longitude}
            onChange={(e) => {
              onChange({ latitude, longitude: e.target.value });
            }}
            className="text-sm font-medium bg-slate-50/50 px-3 py-2 rounded-xl border border-slate-200"
          />
        </div>
      )}

      {error && <p className="text-red-500 text-xs font-medium">{error}</p>}
    </div>
  );
};

export default LocationPicker;

// import { useEffect, useState } from "react";
// import { Crosshair, MapPin } from "lucide-react";

// export interface LocationPickerValue {
//   latitude: string;
//   longitude: string;
// }

// interface LocationPickerProps {
//   value: LocationPickerValue;
//   onChange: (value: LocationPickerValue) => void;
//   allowManualInput?: boolean;
// }

// interface NominatimReverseGeocodeResponse {
//   display_name?: string;
// }

// const isNominatimResponse = (
//   value: unknown,
// ): value is NominatimReverseGeocodeResponse =>
//   typeof value === "object" && value !== null
// ;

// const LocationPicker = ({
//   value,
//   onChange,
//   allowManualInput = true,
// }: LocationPickerProps) => {
//   const { latitude, longitude } = value;
//   const [_placeName, setPlaceName] = useState("");
//   const [_geocodingLoading, setGeocodingLoading] = useState(false);
//   const [locating, setLocating] = useState(false);
//   const [error, setError] = useState("");

//   const hasLocation =
//     latitude !== "" &&
//     longitude !== "" &&
//     !Number.isNaN(Number(latitude)) &&
//     !Number.isNaN(Number(longitude));

//   useEffect(() => {
//     let cancelled = false;

//     if (!hasLocation) {
//       setPlaceName("");
//       return () => {
//         cancelled = true;
//       };
//     }

//     const lat = Number(latitude);
//     const lng = Number(longitude);

//     setGeocodingLoading(true);
//     fetch(
//       `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1&accept-language=en`,
//     )
//       .then(async (res) => {
//         const json: unknown = await res.json();
//         return isNominatimResponse(json) ? json : {};
//       })
//       .then((data) => {
//         if (!cancelled) {
//           setPlaceName(data.display_name ?? "");
//         }
//       })
//       .catch(() => {
//         if (!cancelled) {
//           setPlaceName("");
//         }
//       })
//       .finally(() => {
//         if (!cancelled) {
//           setGeocodingLoading(false);
//         }
//       });

//     return () => {
//       cancelled = true;
//     };
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [latitude, longitude]);

//   const handleUseCurrentLocation = () => {
//     if (navigator.geolocation === undefined) {
//       setError("Geolocation not supported by this browser");
//       return;
//     }
//     setLocating(true);
//     setError("");
//     navigator.geolocation.getCurrentPosition(
//       (pos) => {
//         onChange({
//           latitude: pos.coords.latitude.toString(),
//           longitude: pos.coords.longitude.toString(),
//         });
//         setLocating(false);

//         if (pos.coords.accuracy > 5000) {
//           setError(
//             `Location accuracy is low (~${Math.round(pos.coords.accuracy / 1000)}km off). Try on a mobile device with GPS, or set the pin manually.`,
//           );
//         }
//       },
//       () => {
//         setError("Could not fetch current location");
//         setLocating(false);
//       },
//       {
//         enableHighAccuracy: true,
//         timeout: 10_000,
//         maximumAge: 0,
//       },
//     );
//   };

//   const mapSrc = hasLocation
//     ? (() => {
//         const lat = Number(latitude);
//         const lng = Number(longitude);
//         const delta = 0.01;
//         const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
//         return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&marker=${lat},${lng}&layer=mapnik`;
//       })()
//     : null;

//   return (
//     <div className="space-y-3">
//       <div className="w-full h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-50 flex items-center justify-center">
//         {mapSrc === null ? (
//           <div className="flex flex-col items-center gap-1.5 text-slate-300">
//             <MapPin size={28} />
//             <span className="text-xs font-medium text-slate-400">
//               No location set yet
//             </span>
//           </div>
//         ) : (
//           <iframe
//             title="Location preview"
//             src={mapSrc}
//             className="w-full h-full border-0"
//             loading="lazy"
//           />
//         )}
//       </div>

//       {/* {hasLocation && (
//         <div className="bg-slate-50/60 border border-slate-100 rounded-xl px-3 py-2.5">
//           {geocodingLoading ? (
//             <p className="flex items-center gap-1.5 text-xs text-slate-400">
//               <Loader2 size={12} className="animate-spin" /> Fetching address...
//             </p>
//           ) : placeName ? (
//             <p className="text-xs font-medium text-slate-700 leading-relaxed">
//               {placeName}
//             </p>
//           ) : (
//             <p className="text-xs text-slate-400">
//               Address not found for these coordinates
//             </p>
//           )}
//           <p className="text-[10px] text-slate-400 font-mono mt-1">
//             {Number(latitude).toFixed(5)}, {Number(longitude).toFixed(5)}
//           </p>
//         </div>
//       )} */}

//       <button
//         type="button"
//         onClick={handleUseCurrentLocation}
//         disabled={locating}
//         className="w-full flex items-center justify-center gap-1.5 text-xs font-semibold text-orange-600 bg-orange-50 hover:bg-orange-100 py-2.5 rounded-xl transition disabled:opacity-50"
//       >
//         <Crosshair size={14} className={locating ? "animate-spin" : ""} />
//         {locating ? "Locating..." : "Use Current Location"}
//       </button>

//       {allowManualInput && (
//         <div className="grid grid-cols-2 gap-2">
//           <input
//             type="text"
//             placeholder="Latitude"
//             value={latitude}
//             onChange={(e) => {
//               onChange({ latitude: e.target.value, longitude });
//             }}
//             className="text-sm font-medium bg-slate-50/50 px-3 py-2 rounded-xl border border-slate-200"
//           />
//           <input
//             type="text"
//             placeholder="Longitude"
//             value={longitude}
//             onChange={(e) => {
//               onChange({ latitude, longitude: e.target.value });
//             }}
//             className="text-sm font-medium bg-slate-50/50 px-3 py-2 rounded-xl border border-slate-200"
//           />
//         </div>
//       )}

//       {error && <p className="text-red-500 text-xs font-medium">{error}</p>}
//     </div>
//   );
// };

// export default LocationPicker;
