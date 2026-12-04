// import { useState } from "react";
// import { useMutation } from "@tanstack/react-query";
// import { rpc } from "@/lib/rpc";
// import { MapPin, Save } from "lucide-react";
// import LocationPicker from "@/components/location-picker";

// const LocationSection = () => {
//   const [latitude, setLatitude] = useState("");
//   const [longitude, setLongitude] = useState("");
//   const [error, setError] = useState("");

//   const updateMutation = useMutation(
//     rpc.partners.profile.updateLocation.mutationOptions({
//       meta: { successMessage: "Location updated!" },
//     }),
//   );

//   const hasLocation = latitude !== "" && longitude !== "";

//   const handleSave = () => {
//     setError("");
//     const lat = Number(latitude);
//     const lng = Number(longitude);
//     if (Number.isNaN(lat) || lat < -90 || lat > 90) {
//       setError("Latitude must be between -90 and 90");
//       return;
//     }
//     if (Number.isNaN(lng) || lng < -180 || lng > 180) {
//       setError("Longitude must be between -180 and 180");
//       return;
//     }
//     updateMutation.mutate({ latitude, longitude });
//   };

//   return (
//     <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
//       <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
//         <MapPin size={14} className="text-orange-500" /> Current Location
//       </h3>

//       <LocationPicker
//         value={{ latitude, longitude }}
//         onChange={({ latitude, longitude }) => {
//           setLatitude(latitude);
//           setLongitude(longitude);
//         }}
//       />

//       {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

//       <button
//         onClick={handleSave}
//         disabled={updateMutation.isPending || !hasLocation}
//         className="w-full flex items-center justify-center gap-1.5 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
//       >
//         <Save size={14} />{" "}
//         {updateMutation.isPending ? "Saving..." : "Save Location"}
//       </button>
//     </div>
//   );
// };

// export default LocationSection;

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { rpc } from "@/lib/rpc";
import { MapPin, Save } from "lucide-react";
import LocationPicker from "@/components/location-picker";

const LocationSection = () => {
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [error, setError] = useState("");

  const updateMutation = useMutation(
    rpc.partners.profile.updateLocation.mutationOptions({
      meta: { successMessage: "Location updated!" },
    }),
  );

  const hasLocation = latitude !== "" && longitude !== "";

  const handleSave = () => {
    setError("");
    const lat = Number(latitude);
    const lng = Number(longitude);
    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      setError("Latitude must be between -90 and 90");
      return;
    }
    if (Number.isNaN(lng) || lng < -180 || lng > 180) {
      setError("Longitude must be between -180 and 180");
      return;
    }
    updateMutation.mutate({ latitude, longitude });
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
        <MapPin size={14} className="text-orange-500" /> Current Location
      </h3>

      <LocationPicker
        value={{ latitude, longitude }}
        onChange={({ latitude: newLatitude, longitude: newLongitude }) => {
          setLatitude(newLatitude);
          setLongitude(newLongitude);
        }}
      />

      {error && <p className="text-red-500 text-xs font-medium">{error}</p>}

      <button
        onClick={handleSave}
        disabled={updateMutation.isPending || !hasLocation}
        className="w-full flex items-center justify-center gap-1.5 bg-[#ff8f00] hover:bg-[#e68000] text-white font-bold py-2.5 rounded-xl text-sm transition disabled:opacity-50"
      >
        <Save size={14} />{" "}
        {updateMutation.isPending ? "Saving..." : "Save Location"}
      </button>
    </div>
  );
};

export default LocationSection;