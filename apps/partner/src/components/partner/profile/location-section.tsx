import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MapPin, Save } from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import LocationPicker from "@shared/components/location-picker";

const LocationSection = () => {
  const queryClient = useQueryClient();
  const locationQuery = useQuery(rpc.partners.profile.getLocation.queryOptions());
  const saved = locationQuery.data;

  const [point, setPoint] = useState({ latitude: "", longitude: "" });
  const [radius, setRadius] = useState(10);

  useEffect(() => {
    if (saved) {
      setPoint({ latitude: saved.latitude, longitude: saved.longitude });
      setRadius(saved.serviceRadiusKm);
    }
  }, [saved]);

  const updateMutation = useMutation(
    rpc.partners.profile.updateLocation.mutationOptions({
      meta: { successMessage: "Service area saved" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.profile.getLocation.key(),
        });
      },
    }),
  );

  const hasPoint = point.latitude !== "" && point.longitude !== "";
  const dirty =
    saved === undefined ||
    saved === null ||
    Number(saved.latitude) !== Number(point.latitude) ||
    Number(saved.longitude) !== Number(point.longitude) ||
    saved.serviceRadiusKm !== radius;

  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4">
      <div className="flex items-center gap-2">
        <MapPin size={16} className="text-orange-500" />
        <h3 className="text-sm font-black text-slate-900">Service area</h3>
      </div>

      {saved === null && (
        <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
          Set your base location to appear in customer searches. Without it you
          will not be listed.
        </p>
      )}

      <LocationPicker
        value={point}
        onChange={setPoint}
        radiusKm={hasPoint ? radius : undefined}
        className="h-56"
      />

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="service-radius"
            className="text-xs font-bold uppercase tracking-wider text-slate-600"
          >
            Travel radius
          </label>
          <span className="text-sm font-black text-slate-900">{radius} km</span>
        </div>
        <input
          id="service-radius"
          type="range"
          min={1}
          max={25}
          step={1}
          value={radius}
          onChange={(e) => {
            setRadius(Number(e.target.value));
          }}
          className="mt-2 w-full accent-[#ff8f00]"
        />
        <p className="text-[11px] text-slate-400">
          Customers within this distance of your pin can book you (1–25 km).
        </p>
      </div>

      <button
        type="button"
        disabled={!hasPoint || !dirty || updateMutation.isPending}
        onClick={() => {
          updateMutation.mutate({
            latitude: point.latitude,
            longitude: point.longitude,
            serviceRadiusKm: radius,
          });
        }}
        className="w-full flex items-center justify-center gap-1.5 text-sm font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] disabled:opacity-50 py-2.5 rounded-xl transition"
      >
        <Save size={14} />
        {updateMutation.isPending ? "Saving..." : "Save service area"}
      </button>
    </div>
  );
};

export default LocationSection;
