import { o } from "@/rpc";
import { protectedProcedure } from "@/rpc/procedures";

import { NotificationService } from "./service";

export const notificationsRouter = o.notifications.router({
  list: protectedProcedure.notifications.list.handler(
    async ({ input, context }) =>
      await NotificationService.list(input, context.user.id)
  ),

  unreadCount: protectedProcedure.notifications.unreadCount.handler(
    async ({ context }) => await NotificationService.unreadCount(context.user.id)
  ),

  markRead: protectedProcedure.notifications.markRead.handler(
    async ({ input, context }) =>
      await NotificationService.markRead(input.id, context.user.id)
  ),

  markAllRead: protectedProcedure.notifications.markAllRead.handler(
    async ({ context }) => await NotificationService.markAllRead(context.user.id)
  ),
});
