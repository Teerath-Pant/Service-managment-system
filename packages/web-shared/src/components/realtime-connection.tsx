import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";
import {
  connectRealtime,
  disconnectRealtime,
  onRealtimeOpen,
  subscribeRealtime,
} from "@shared/lib/realtime";

/**
 * Keeps the live connection open while someone is signed in, and refetches
 * what a new notification may have changed. Renders nothing.
 */
export default function RealtimeConnection() {
  const { data: session } = authClient.useSession();
  const queryClient = useQueryClient();
  const signedIn = Boolean(session);

  useEffect(() => {
    if (!signedIn) {
      disconnectRealtime();
      return () => null;
    }
    connectRealtime();

    const refresh = () => {
      // Only queries on screen refetch.
      const keys = [
        rpc.notifications.key(),
        rpc.bookings.key(),
        rpc.wallet.key(),
        rpc.partnerWallet.key(),
        rpc.dashboard.key(),
      ];
      for (const queryKey of keys) {
        void queryClient.invalidateQueries({ queryKey });
      }
    };

    const stop = subscribeRealtime((message) => {
      if (message.type === "notification") {
        refresh();
      }
    });
    // After a reconnect, events in between may have been missed.
    let first = true;
    const stopOpen = onRealtimeOpen(() => {
      if (first) {
        first = false;
        return;
      }
      refresh();
    });

    return () => {
      stop();
      stopOpen();
      disconnectRealtime();
    };
  }, [signedIn, queryClient]);

  return null;
}
