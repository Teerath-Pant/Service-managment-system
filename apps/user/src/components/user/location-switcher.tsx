import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ChevronDown,
  Crosshair,
  Loader2,
  MapPin,
  Plus,
  TriangleAlert,
} from "lucide-react";
import { SERVICE_AREA } from "@repo/shared/service-area";
import AddressForm from "@shared/components/address/address-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";
import ChooseAddressModal, {
  ChooseAddressButton,
} from "@/components/address/choose-address-modal";
import { useServedPostalCodes } from "@/hooks/use-served-postal-codes";
import type { DisplayLocation } from "@/lib/location-store";
import {
  useDisplayLocation,
  writeStoredDisplayLocation,
} from "@/lib/location-store";

const SERVICE_CITIES = [
  "Rudrapur",
  "Kashipur",
  "Haldwani",
  "Kichha",
  "Pantnagar",
  "Bazpur",
  "Sitarganj",
  "Gadarpur",
] as const;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const pickText = (
  obj: Record<string, unknown>,
  keys: string[],
  fallback: string,
): string => {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "string" && val.trim().length > 0) {
      return val.trim();
    }
  }
  return fallback;
};

async function reverseGeocodeArea(
  lat: number,
  lng: number,
): Promise<{ city: string; postalCode?: string }> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
    );
    const json: unknown = await res.json();
    if (isRecord(json) && isRecord(json.address)) {
      const city = pickText(
        json.address,
        ["city", "town", "village", "suburb", "state_district"],
        SERVICE_AREA.city,
      );
      const rawPostcode = json.address.postcode;
      const postalCode =
        typeof rawPostcode === "string" && rawPostcode.trim() !== ""
          ? rawPostcode.trim()
          : undefined;
      return {
        city,
        ...(postalCode === undefined ? {} : { postalCode }),
      };
    }
  } catch {
    // Offline or blocked geocoder — fall back cleanly.
  }
  return { city: SERVICE_AREA.city };
}

// "Where do you want the service?" in the navbar. Only "Add new address" saves
// to the DB; current location, pincode browse, and city pills update the display & catalog scope.
const LocationSwitcher = () => {
  const queryClient = useQueryClient();
  const { data: sessionData } = authClient.useSession();
  const isCustomer = sessionData?.user.role === "customer";

  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [choosingAddress, setChoosingAddress] = useState(false);
  const [locating, setLocating] = useState(false);
  const [pincodeInput, setPincodeInput] = useState("");
  const [locationError, setLocationError] = useState("");
  const displayLocation = useDisplayLocation();

  const { data, isLoading } = useQuery({
    ...rpc.addresses.list.queryOptions({ input: { page: 1, pageSize: 50 } }),
    enabled: isCustomer,
  });
  const addresses = data?.items ?? [];
  const current = addresses.find((a) => a.isDefault) ?? addresses[0] ?? null;
  const { isServed } = useServedPostalCodes(current === null ? [] : [current]);

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: rpc.addresses.key() }),
      queryClient.invalidateQueries({ queryKey: rpc.services.key() }),
      queryClient.invalidateQueries({ queryKey: rpc.banners.key() }),
    ]);
  };

  const choose = useMutation(
    rpc.addresses.update.mutationOptions({
      meta: { successMessage: "Location updated" },
      onSuccess: async () => {
        writeStoredDisplayLocation(null);
        await refresh();
        setChoosingAddress(false);
      },
    }),
  );

  const setTemporaryLocation = (loc: DisplayLocation) => {
    writeStoredDisplayLocation(loc);
    void queryClient.invalidateQueries({ queryKey: rpc.services.key() });
    void queryClient.invalidateQueries({ queryKey: rpc.banners.key() });
    setOpen(false);
  };

  const handleUseCurrentLocation = () => {
    if (
      typeof navigator === "undefined" ||
      navigator.geolocation === undefined
    ) {
      setLocationError("Location is not supported by this browser.");
      return;
    }
    setLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        void (async () => {
          const area = await reverseGeocodeArea(lat, lng);
          setLocating(false);
          setTemporaryLocation({
            label: "Current",
            city: area.city,
            ...(area.postalCode === undefined
              ? {}
              : { postalCode: area.postalCode }),
            isCurrent: true,
          });
        })();
      },
      () => {
        setLocationError(
          "Could not get current location. Please allow location access.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 },
    );
  };

  const handlePickCity = (cityName: string) => {
    setLocationError("");
    setTemporaryLocation({
      label: cityName,
      city: cityName,
      isCurrent: false,
    });
  };

  const handleApplyPincode = (e: React.SyntheticEvent) => {
    e.preventDefault();
    const cleaned = pincodeInput.trim();
    if (!/^[a-zA-Z0-9\-\s]{3,12}$/u.test(cleaned)) {
      setLocationError("Please enter a valid postal code / pincode.");
      return;
    }
    setLocationError("");
    setTemporaryLocation({
      label: "Pincode",
      city: cleaned,
      postalCode: cleaned,
      isCurrent: false,
    });
    setPincodeInput("");
  };

  const close = () => {
    setOpen(false);
    setAdding(false);
    setChoosingAddress(false);
    setLocationError("");
    choose.reset();
  };

  let locationLabel = "Add location";
  if (displayLocation !== null) {
    if (displayLocation.isCurrent === true) {
      locationLabel =
        displayLocation.postalCode === undefined
          ? `Current · ${displayLocation.city}`
          : `Current · ${displayLocation.city} (${displayLocation.postalCode})`;
    } else if (displayLocation.label === "Pincode") {
      locationLabel = `PIN · ${displayLocation.postalCode ?? displayLocation.city}`;
    } else {
      locationLabel = displayLocation.city;
    }
  } else if (isLoading) {
    locationLabel = "…";
  } else if (current !== null) {
    locationLabel = `${current.label ?? "Home"} · ${current.city} (${current.postalCode})`;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
        aria-label="Change location"
        className="flex min-w-0 max-w-44 sm:max-w-60 items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-left text-[#1f2937] hover:border-[#ff8c00]/60 transition-colors cursor-pointer"
      >
        <MapPin className="h-4 w-4 shrink-0 text-[#ff8c00]" />
        <span className="min-w-0 truncate text-xs sm:text-sm font-semibold">
          {locationLabel}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" />
      </button>

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !choosingAddress) {
            close();
          }
        }}
      >
        <DialogContent
          className={`w-[calc(100%-2rem)] ${
            adding ? "sm:max-w-3xl lg:max-w-4xl" : "sm:max-w-lg"
          } max-h-[88vh] overflow-y-auto overflow-x-hidden rounded-2xl p-4 sm:p-6`}
        >
          <DialogHeader>
            <DialogTitle className="text-slate-900 font-extrabold">
              {adding ? "Add New Address" : "Where do you need the service?"}
            </DialogTitle>
            {!adding && (
              <DialogDescription className="text-slate-500 text-sm">
                Pick your current location, a saved address, or a city to
                display.
              </DialogDescription>
            )}
          </DialogHeader>

          {adding ? (
            <div className="w-full [&_form>div:first-child]:hidden">
              <AddressForm
                onSuccess={() => {
                  writeStoredDisplayLocation(null);
                  void refresh();
                  setAdding(false);
                }}
                onCancel={() => {
                  setAdding(false);
                }}
              />
            </div>
          ) : (
            <div className="space-y-4">
              {/* 1. Choose Current Location (without map, display only) */}
              <button
                type="button"
                disabled={locating}
                onClick={handleUseCurrentLocation}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-50 px-4 py-3 text-sm font-bold text-[#e67300] ring-1 ring-orange-200/80 transition hover:bg-orange-100/80 disabled:opacity-60 cursor-pointer"
              >
                {locating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Crosshair className="h-4 w-4" />
                )}
                <span>
                  {locating
                    ? "Detecting current location..."
                    : "Choose Current Location"}
                </span>
              </button>

              {/* 1b. Browse by Pincode (scopes franchise services, banners, and pricing) */}
              <form onSubmit={handleApplyPincode} className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Browse by Pincode
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={12}
                    value={pincodeInput}
                    onChange={(e) => {
                      setPincodeInput(e.target.value);
                      if (locationError !== "") {
                        setLocationError("");
                      }
                    }}
                    placeholder="Enter pincode (e.g. 263153)"
                    className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 placeholder-slate-400 focus:border-[#ff8c00] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#e67e00] cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
              </form>

              {/* 2. Choose Saved Address */}
              {isCustomer && (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    Saved Address
                  </p>
                  <ChooseAddressButton
                    selectedAddress={current}
                    onClick={() => {
                      choose.reset();
                      setLocationError("");
                      setChoosingAddress(true);
                    }}
                  />
                  {displayLocation === null &&
                    current !== null &&
                    !isServed(current) && (
                      <p className="flex items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
                        <TriangleAlert size={14} className="shrink-0" />
                        <span>
                          Service is not available for pincode {current.postalCode} yet
                        </span>
                      </p>
                    )}
                </div>
              )}

              {/* 3. Nearby Service Cities Pills (display only) */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Service Cities
                </p>
                <div className="flex flex-wrap gap-2">
                  {SERVICE_CITIES.map((cityName) => {
                    const activeCity = (
                      displayLocation?.city ??
                      current?.city ??
                      ""
                    ).toLowerCase();
                    const isActive = activeCity === cityName.toLowerCase();
                    return (
                      <button
                        key={cityName}
                        type="button"
                        onClick={() => {
                          handlePickCity(cityName);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                          isActive
                            ? "border-[#ff8c00] bg-orange-50 text-[#e67300]"
                            : "border-slate-200 bg-white text-slate-700 hover:border-[#ff8c00]/60 hover:text-[#e67300]"
                        }`}
                      >
                        <MapPin className="h-3 w-3 text-[#ff8c00]" />
                        {cityName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {locationError !== "" && (
                <p className="text-xs font-semibold text-red-600">
                  {locationError}
                </p>
              )}

              {choose.isError && (
                <p className="text-xs font-semibold text-red-600">
                  {choose.error.message}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  setAdding(true);
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#ff8f00] py-2.5 text-sm font-bold text-[#e68000] hover:bg-orange-50 cursor-pointer"
              >
                <Plus size={16} /> Add new address
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ChooseAddressModal
        open={choosingAddress}
        selectedId={current?.id ?? null}
        title="Choose Your Address"
        subtitle="Pick the address where you want the service."
        confirmLabel="Confirm"
        isConfirming={choose.isPending}
        errorMessage={choose.isError ? choose.error.message : null}
        onConfirm={(address) => {
          writeStoredDisplayLocation(null);
          if (address.id === current?.id) {
            setChoosingAddress(false);
            return;
          }
          choose.mutate({ id: address.id, isDefault: true });
        }}
        onClose={() => {
          choose.reset();
          setChoosingAddress(false);
        }}
      />
    </>
  );
};

export default LocationSwitcher;
