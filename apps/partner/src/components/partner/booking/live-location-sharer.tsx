import { useEffect, useState } from "react";
import { Navigation } from "lucide-react";
import { sendRealtime } from "@shared/lib/realtime";

type State = "starting" | "sharing" | "denied" | "unsupported";

/**
 * While a job is on, sends this browser's position to the customer (through
 * the server's WebSocket). The server drops updates that come faster than
 * every couple of seconds. Renders a small status line.
 */
export default function LiveLocationSharer({
  bookingId,
}: {
  bookingId: string;
}) {
  const supported = typeof navigator !== "undefined" && "geolocation" in navigator;
  const [state, setState] = useState<State>(
    supported ? "starting" : "unsupported",
  );

  useEffect(() => {
    if (!supported) {
      return () => null;
    }
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setState("sharing");
        sendRealtime({
          type: "location",
          bookingId,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setState("denied");
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20_000 },
    );
    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [bookingId, supported]);

  if (state === "unsupported") {
    return null;
  }

  return (
    <p
      className={`flex items-center gap-1.5 text-[11px] font-semibold ${
        state === "denied" ? "text-red-500" : "text-emerald-600"
      }`}
    >
      <Navigation size={12} />
      {state === "denied"
        ? "Allow location in your browser so the customer can see you on the way."
        : "Sharing your live location with the customer"}
    </p>
  );
}
