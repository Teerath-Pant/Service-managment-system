// Live connections: which sockets belong to which user, and how an event
// reaches them.
//
// - REDIS_URL set   -> events go through Redis pub/sub, so a socket on any
//   server instance gets them.
// - REDIS_URL empty (or Redis down) -> delivered to sockets on this instance.
import { env } from "@repo/env/server";
import Redis from "ioredis";
import { z } from "zod";

import { logger } from "@/lib/logger";

const eventSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("notification") }),
  z.object({
    type: z.literal("partner_location"),
    bookingId: z.string(),
    lat: z.number(),
    lng: z.number(),
    at: z.number(),
  }),
]);
const envelopeSchema = z.object({ userId: z.string(), event: eventSchema });
const lastLocationSchema = z.object({
  lat: z.number(),
  lng: z.number(),
  at: z.number(),
});

export type Socket = { send: (data: string) => void };

export type RealtimeEvent =
  // Something new for the user (a notification, so bookings/wallet may have
  // changed too): the app refetches.
  | { type: "notification" }
  | {
      type: "partner_location";
      bookingId: string;
      lat: number;
      lng: number;
      at: number;
    };

const CHANNEL = "realtime:events";
const LOCATION_TTL_SECONDS = 10 * 60;

const sockets = new Map<string, Set<Socket>>();

export const addSocket = (userId: string, socket: Socket) => {
  const set = sockets.get(userId) ?? new Set<Socket>();
  set.add(socket);
  sockets.set(userId, set);
};

export const removeSocket = (userId: string, socket: Socket) => {
  const set = sockets.get(userId);
  if (!set) {
    return;
  }
  set.delete(socket);
  if (set.size === 0) {
    sockets.delete(userId);
  }
};

const deliverLocal = (userId: string, event: RealtimeEvent) => {
  const set = sockets.get(userId);
  if (!set) {
    return;
  }
  const data = JSON.stringify(event);
  for (const socket of set) {
    try {
      socket.send(data);
    } catch {
      // The socket is closing; its close handler removes it.
    }
  }
};

const createClient = (): Redis | null => {
  if (env.REDIS_URL === undefined) {
    return null;
  }
  const client = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 1,
    enableOfflineQueue: false,
  });
  // Already reported by the cache; stay quiet here.
  client.on("error", () => {
    // Already reported by the cache.
  });
  return client;
};

const publisher = createClient();
const subscriber = createClient();

if (subscriber) {
  subscriber.on("ready", () => {
    void (async () => {
      try {
        await subscriber.subscribe(CHANNEL);
      } catch (error) {
        logger.error("[realtime] subscribe failed", error);
      }
    })();
  });
  subscriber.on("message", (_channel, raw) => {
    try {
      const parsed = envelopeSchema.parse(JSON.parse(raw));
      deliverLocal(parsed.userId, parsed.event);
    } catch (error) {
      logger.error("[realtime] bad message", error);
    }
  });
}

/** Sends an event to every open socket of a user. Never throws. */
export const publishToUser = (userId: string, event: RealtimeEvent) => {
  // With Redis the subscriber delivers it (to every instance, this one
  // included); without it, deliver here.
  if (publisher?.status === "ready" && subscriber?.status === "ready") {
    void (async () => {
      try {
        await publisher.publish(CHANNEL, JSON.stringify({ userId, event }));
      } catch (error) {
        logger.error("[realtime] publish failed", error);
        deliverLocal(userId, event);
      }
    })();
    return;
  }
  deliverLocal(userId, event);
};

// Last known position per booking, so a customer who opens the map mid-way
// sees the partner at once instead of waiting for the next update.
type LastLocation = { lat: number; lng: number; at: number };
const lastLocations = new Map<string, LastLocation>();
const locationKey = (bookingId: string) => `realtime:location:${bookingId}`;

export const saveLastLocation = async (
  bookingId: string,
  location: LastLocation
) => {
  lastLocations.set(bookingId, location);
  if (publisher?.status === "ready") {
    try {
      await publisher.set(
        locationKey(bookingId),
        JSON.stringify(location),
        "EX",
        LOCATION_TTL_SECONDS
      );
    } catch {
      // The in-memory copy above still serves this instance.
    }
  }
};

export const readLastLocation = async (
  bookingId: string
): Promise<LastLocation | null> => {
  if (publisher?.status === "ready") {
    try {
      const raw = await publisher.get(locationKey(bookingId));
      if (raw !== null) {
        return lastLocationSchema.parse(JSON.parse(raw));
      }
    } catch {
      // Fall back to this instance's copy.
    }
  }
  const local = lastLocations.get(bookingId);
  return local !== undefined && Date.now() - local.at < LOCATION_TTL_SECONDS * 1000
    ? local
    : null;
};

export const clearLastLocation = (bookingId: string) => {
  lastLocations.delete(bookingId);
};
