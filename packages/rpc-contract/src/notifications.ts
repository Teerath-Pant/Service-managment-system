import { oc } from "@orpc/contract";
import {
  markNotificationReadSchema,
  notificationOutputSchema,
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
};
