import { escapeHtml, sendEmail } from "@repo/auth";
import { db } from "@repo/db";
import {
  notificationLogs,
  notifications,
  users,
} from "@repo/db/schema";
import type { NotificationOutput } from "@repo/schemas/notification";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import { NotificationType, Role } from "@repo/shared/enums";
import { and, count, desc, eq, gte } from "drizzle-orm";

import { cached, invalidateCache } from "@/lib/cache";
import { logger } from "@/lib/logger";
import { paginate } from "@/utils/pagination";

import { publishToUser } from "@/realtime/hub";

import { sendPush } from "./push";

const UNREAD_TTL_SECONDS = 5;
const unreadKey = (userId: string) => `notifications:unread:${userId}`;

// Only the last day is shown. Older rows stay in the table but no API returns or counts them
// (the websocket carries no notification data, only a "refetch" signal, so it is covered too).
const VISIBLE_FOR_MS = 24 * 60 * 60 * 1000;
const isRecent = () =>
  gte(notifications.createdAt, new Date(Date.now() - VISIBLE_FOR_MS));

type NotifyArgs = {
  userId: string;
  title: string;
  message: string;
  type?: NotificationType;
  /** true: in-app + email. Default: in-app only. */
  email?: boolean;
};

const emailHtml = (title: string, message: string) =>
  `<div style="font-family:sans-serif;max-width:520px"><h2>${escapeHtml(title)}</h2><p>${escapeHtml(message)}</p></div>`;

/**
 * Saves an in-app notification and optionally emails the user.
 * Never throws: callers fire it after their own work has succeeded.
 */
async function notify({
  userId,
  title,
  message,
  type = NotificationType.booking,
  email = false,
}: NotifyArgs) {
  try {
    const [row] = await db
      .insert(notifications)
      .values({ userId, title, message, type })
      .returning({ id: notifications.id });
    await invalidateCache(unreadKey(userId));

    // Open web pages update at once; phones get the push below.
    publishToUser(userId, { type: "notification" });

    // Not awaited: the phone push must not slow the caller down.
    void sendPush(userId, {
      title,
      body: message,
      data: { type, ...(row ? { notificationId: row.id } : {}) },
    });

    if (!email || !row) {
      return;
    }

    const user = await db.query.users.findFirst({
      where: { id: userId },
      columns: { email: true },
    });

    if (!user) {
      return;
    }

    const result = await sendEmail({
      to: user.email,
      subject: title,
      html: emailHtml(title, message),
    });

    // result === null: email not configured, nothing to log.
    if (result !== null) {
      await db.insert(notificationLogs).values({
        notificationId: row.id,
        provider: "brevo",
        status: result.ok ? "sent" : "failed",
        response: result.body,
      });
    }
  } catch (error) {
    logger.error("[notify] failed", error);
  }
}

async function notifyAdmins(args: Omit<NotifyArgs, "userId">) {
  try {
    const admins = await db
      .select({ id: users.id })
      .from(users)
      .where(and(eq(users.role, Role.admin), eq(users.isActive, true)));

    await Promise.all(admins.map((a) => notify({ ...args, userId: a.id })));
  } catch (error) {
    logger.error("[notifyAdmins] failed", error);
  }
}

export const NotificationService = {
  notify,
  notifyAdmins,

  list: async (
    input: OffsetPaginationParsed,
    userId: string
  ): Promise<OffsetPaginationResult<NotificationOutput>> => {
    const where = and(eq(notifications.userId, userId), isRecent());

    return await paginate({
      query: db
        .select({
          id: notifications.id,
          title: notifications.title,
          message: notifications.message,
          type: notifications.type,
          isRead: notifications.isRead,
          readAt: notifications.readAt,
          createdAt: notifications.createdAt,
        })
        .from(notifications)
        .where(where)
        .orderBy(desc(notifications.createdAt)),
      countQuery: db.select({ value: count() }).from(notifications).where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
  },

  // Polled every few seconds by every open app, so kept for a few seconds.
  unreadCount: async (userId: string) =>
    await cached(unreadKey(userId), UNREAD_TTL_SECONDS, async () => {
      const [row] = await db
        .select({ value: count() })
        .from(notifications)
        .where(
          and(
            eq(notifications.userId, userId),
            eq(notifications.isRead, false),
            isRecent()
          )
        );
      return { count: row?.value ?? 0 };
    }),

  markRead: async (id: string, userId: string) => {
    await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(and(eq(notifications.id, id), eq(notifications.userId, userId)));
    await invalidateCache(unreadKey(userId));
    return { ok: true as const };
  },

  markAllRead: async (userId: string) => {
    await db
      .update(notifications)
      .set({ isRead: true, readAt: new Date() })
      .where(
        and(eq(notifications.userId, userId), eq(notifications.isRead, false))
      );
    await invalidateCache(unreadKey(userId));
    return { ok: true as const };
  },
};
