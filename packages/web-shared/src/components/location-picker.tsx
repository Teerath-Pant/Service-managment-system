import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import type {
  LocationPickerProps,
  LocationPickerValue,
} from "@shared/components/location-picker-client";

export type { LocationPickerValue };

const LocationPicker = (props: LocationPickerProps) => {
  const [ClientPicker, setClientPicker] =
    useState<ComponentType<LocationPickerProps> | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const mod = await import("@shared/components/location-picker-client");
      if (active) {
        setClientPicker(() => mod.default);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, []);

  if (ClientPicker === null) {
    return (
      <div
        className={`${props.className ?? "h-64"} flex w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-400`}
      >
        Loading map…
      </div>
    );
  }

  return <ClientPicker {...props} />;
};

export default LocationPicker;
