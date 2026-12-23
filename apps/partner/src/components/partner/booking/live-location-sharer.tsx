import { useEffect, useState } from "react";
import { Navigation } from "lucide-react";
import { onRealtimeOpen, sendRealtime } from "@shared/lib/realtime";

type State =
  | "starting"
  | "connecting"
  | "sharing"
  | "denied"
  | "unavailable"
  | "unsupported";

// watchPosition only fires when the position changes, so a partner who stands
// still would send once and then go quiet. The last fix is sent again this often.
const RESEND_EVERY_MS = 8000;

const MESSAGES: Record<Exclude<State, "unsupported">, string> = {
  starting: "Getting your location…",
  connecting: "Connecting to share your location…",
  sharing: "Sharing your live location with the customer",
  denied: "Allow location in your browser so the customer can see you on the way.",
  unavailable:
    "Could not get your location. Turn on GPS / location services and keep this page open.",
};

/**
 * While a job is on, sends this browser's position to the customer (through
 * the server's WebSocket). The server drops updates that come faster than
 * every couple of seconds. The status line says "Sharing" only once a
 * position has actually been sent.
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

    let latest: { lat: number; lng: number } | null = null;

    // False while the socket is not open yet: the position is kept and retried.
    const send = () => {
      if (latest === null) {
        return;
      }
      const sent = sendRealtime({
        type: "location",
        bookingId,
        lat: latest.lat,
        lng: latest.lng,
      });
      setState((current) =>
        current === "denied" ? current : sent ? "sharing" : "connecting",
      );
    };

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        latest = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        send();
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setState("denied");
        } else if (latest === null) {
          // Position unavailable or timed out, and nothing to send yet.
          setState("unavailable");
        }
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 20_000 },
    );

    const timer = setInterval(send, RESEND_EVERY_MS);
    // As soon as the live connection opens (or reopens), send what we have.
    const stopOpen = onRealtimeOpen(send);

    return () => {
      navigator.geolocation.clearWatch(watchId);
      clearInterval(timer);
      stopOpen();
    };
  }, [bookingId, supported]);

  if (state === "unsupported") {
    return null;
  }

  const bad = state === "denied" || state === "unavailable";

  return (
    <p
      className={`flex items-center gap-1.5 text-[11px] font-semibold ${
        bad ? "text-red-500" : state === "sharing" ? "text-emerald-600" : "text-amber-500"
      }`}
    >
      <Navigation size={12} />
      {MESSAGES[state]}
    </p>
  );
}
