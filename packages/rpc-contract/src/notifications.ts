import { oc } from "@orpc/contract";
import {
  markNotificationReadSchema,
  notificationOutputSchema,
  registerPushTokenSchema,
  unregisterPushTokenSchema,
  unreadCountOutputSchema,
} from "@repo/schemas/notification";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";
import { z } from "zod";

export const notificationsContract = {
  list: oc
    .input(offsetPaginationInputSchema)
    .output(offsetPaginationOutputSchema(notificationOutputSchema)),
  unreadCount: oc.output(unreadCountOutputSchema),
  markRead: oc.input(markNotificationReadSchema).output(z.object({ ok: z.literal(true) })),
  markAllRead: oc.output(z.object({ ok: z.literal(true) })),
  // Phone push token of the signed-in user; the app sends it after login.
  registerPushToken: oc
    .input(registerPushTokenSchema)
    .output(z.object({ ok: z.literal(true) })),
  unregisterPushToken: oc
    .input(unregisterPushTokenSchema)
    .output(z.object({ ok: z.literal(true) })),
};
