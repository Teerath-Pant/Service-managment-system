// Phone push notifications through Expo's push service.
import { db } from "@repo/db";
import { deviceTokens } from "@repo/db/schema";
import type { DeviceType } from "@repo/shared/enums";
import { and, eq, inArray } from "drizzle-orm";

import { logger } from "@/lib/logger";

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";
// Expo takes at most 100 messages in one request.
const BATCH_SIZE = 100;
const SEND_TIMEOUT_MS = 10_000;

export const registerPushToken = async (
  userId: string,
  input: { pushToken: string; deviceType: DeviceType }
) => {
  // One row per token: if the phone is now used by someone else, it moves.
  await db
    .insert(deviceTokens)
    .values({
      userId,
      pushToken: input.pushToken,
      deviceType: input.deviceType,
      lastUsedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: deviceTokens.pushToken,
      set: {
        userId,
        deviceType: input.deviceType,
        lastUsedAt: new Date(),
        updatedAt: new Date(),
      },
    });
  return { ok: true as const };
};

export const unregisterPushToken = async (userId: string, pushToken: string) => {
  await db
    .delete(deviceTokens)
    .where(
      and(eq(deviceTokens.userId, userId), eq(deviceTokens.pushToken, pushToken))
    );
  return { ok: true as const };
};

type Ticket = { status: "ok" | "error"; details?: { error?: string } };

const isTicketList = (value: unknown): value is { data: Ticket[] } =>
  typeof value === "object" &&
  value !== null &&
  "data" in value &&
  Array.isArray(value.data);

type PushMessage = {
  title: string;
  body: string;
  data?: Record<string, unknown>;
};

/** Sends one batch (max 100) and forgets the tokens Expo says are gone. */
const sendBatch = async (tokens: string[], message: PushMessage) => {
  const response = await fetch(EXPO_PUSH_URL, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(
      tokens.map((to) => ({
        to,
        title: message.title,
        body: message.body,
        data: message.data ?? {},
        sound: "default",
        channelId: "default",
      }))
    ),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  });

  const result: unknown = await response.json();
  if (!isTicketList(result)) {
    logger.error("[push] unexpected response", result);
    return;
  }

  // Tickets come back in the same order as the messages.
  const dead = tokens.filter(
    (_, index) =>
      result.data[index]?.status === "error" &&
      result.data[index].details?.error === "DeviceNotRegistered"
  );
  if (dead.length > 0) {
    await db.delete(deviceTokens).where(inArray(deviceTokens.pushToken, dead));
  }
};

/**
 * Sends a push to every phone the user is signed in on. Never throws: a
 * failed push must not fail the notification that triggered it.
 */
export const sendPush = async (userId: string, message: PushMessage) => {
  try {
    const rows = await db
      .select({ pushToken: deviceTokens.pushToken })
      .from(deviceTokens)
      .where(eq(deviceTokens.userId, userId));
    const tokens = rows.map((r) => r.pushToken);

    const batches: string[][] = [];
    for (let i = 0; i < tokens.length; i += BATCH_SIZE) {
      batches.push(tokens.slice(i, i + BATCH_SIZE));
    }
    await Promise.all(
      batches.map(async (batch) => {
        await sendBatch(batch, message);
      })
    );
  } catch (error) {
    logger.error("[push] failed", error);
  }
};
