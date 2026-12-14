// The /ws endpoint: one socket per open app, for live events and for the
// partner's live position while a job is on.
import { createNodeWebSocket } from "@hono/node-ws";
import { authForOrigin, webOrigins } from "@repo/auth";
import { db } from "@repo/db";
import { bookingAssignments, bookings, partnerProfiles } from "@repo/db/schema";
import { BookingAssignmentStatus, BookingStatus } from "@repo/shared/enums";
import { and, eq } from "drizzle-orm";
import type { Hono } from "hono";
import { z } from "zod";

import { logger } from "@/lib/logger";

import {
  addSocket,
  publishToUser,
  readLastLocation,
  removeSocket,
  saveLastLocation,
} from "./hub";
import type { Socket } from "./hub";

// Location counts only while the partner is on the job.
const TRACKING_STATUSES = new Set<string>([
  BookingStatus.accepted,
  BookingStatus.partner_arrived,
  BookingStatus.in_progress,
]);
// A phone should not send faster than this; extra updates are dropped.
const MIN_LOCATION_GAP_MS = 2000;
const MAX_MESSAGE_BYTES = 2048;

const messageSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("ping") }),
  z.object({ type: z.literal("watch"), bookingId: z.uuid() }),
  z.object({
    type: z.literal("location"),
    bookingId: z.uuid(),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
]);

/** The customer's booking, if it is theirs and still being tracked. */
const trackedBookingOfCustomer = async (bookingId: string, userId: string) => {
  const booking = await db.query.bookings.findFirst({
    where: { id: bookingId, customerId: userId },
    columns: { id: true, status: true },
  });
  return booking && TRACKING_STATUSES.has(booking.status) ? booking : null;
};

/** The booking's customer, if this user is its accepted partner and it is on. */
const customerOfPartnerBooking = async (bookingId: string, userId: string) => {
  const [row] = await db
    .select({ customerId: bookings.customerId, status: bookings.status })
    .from(bookingAssignments)
    .innerJoin(bookings, eq(bookings.id, bookingAssignments.bookingId))
    .innerJoin(
      partnerProfiles,
      eq(partnerProfiles.id, bookingAssignments.partnerId)
    )
    .where(
      and(
        eq(bookingAssignments.bookingId, bookingId),
        eq(bookingAssignments.status, BookingAssignmentStatus.accepted),
        eq(partnerProfiles.userId, userId)
      )
    )
    .limit(1);
  return row && TRACKING_STATUSES.has(row.status) ? row.customerId : null;
};

export const setupRealtime = (app: Hono) => {
  const websocket = createNodeWebSocket({ app });
  const { upgradeWebSocket } = websocket;

  app.get(
    "/ws",
    upgradeWebSocket(async (c) => {
      const origin = c.req.header("origin");
      // Browsers always send their origin; only our own pages may connect.
      // The native app sends none.
      const originOk = origin === undefined || webOrigins.includes(origin);
      const session = originOk
        ? await authForOrigin(origin).api.getSession({
            headers: c.req.raw.headers,
          })
        : null;
      const userId = session?.user.id ?? null;

      let socket: Socket | null = null;
      let lastLocationAt = 0;

      return {
        onOpen(_event, ws) {
          if (userId === null) {
            ws.close(1008, "Not signed in");
            return;
          }
          socket = { send: (data) => { ws.send(data); } };
          addSocket(userId, socket);
        },

        async onMessage(event, ws) {
          if (userId === null || typeof event.data !== "string") {
            return;
          }
          if (event.data.length > MAX_MESSAGE_BYTES) {
            return;
          }

          let message: z.infer<typeof messageSchema>;
          try {
            message = messageSchema.parse(JSON.parse(event.data));
          } catch {
            return;
          }

          try {
            if (message.type === "ping") {
              ws.send(JSON.stringify({ type: "pong" }));
              return;
            }

            if (message.type === "watch") {
              const booking = await trackedBookingOfCustomer(
                message.bookingId,
                userId
              );
              const last = booking
                ? await readLastLocation(message.bookingId)
                : null;
              if (last) {
                ws.send(
                  JSON.stringify({
                    type: "partner_location",
                    bookingId: message.bookingId,
                    ...last,
                  })
                );
              }
              return;
            }

            // message.type === "location"
            const now = Date.now();
            if (now - lastLocationAt < MIN_LOCATION_GAP_MS) {
              return;
            }
            lastLocationAt = now;

            const customerId = await customerOfPartnerBooking(
              message.bookingId,
              userId
            );
            if (customerId === null) {
              return;
            }
            const location = { lat: message.lat, lng: message.lng, at: now };
            await saveLastLocation(message.bookingId, location);
            publishToUser(customerId, {
              type: "partner_location",
              bookingId: message.bookingId,
              ...location,
            });
          } catch (error) {
            logger.error("[ws] message failed", error);
          }
        },

        onClose() {
          if (userId !== null && socket !== null) {
            removeSocket(userId, socket);
          }
        },
      };
    })
  );

  return (server: Parameters<typeof websocket.injectWebSocket>[0]) => {
    websocket.injectWebSocket(server);
  };
};
