import { DeviceType, NotificationType } from "@repo/shared/enums";
import { z } from "zod";

export const notificationOutputSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  message: z.string(),
  type: z.enum(NotificationType.values),
  isRead: z.boolean(),
  readAt: z.date().nullable(),
  createdAt: z.date(),
});

export const markNotificationReadSchema = z.object({ id: z.uuid() });

export const unreadCountOutputSchema = z.object({ count: z.number().int() });

export const registerPushTokenSchema = z.object({
  pushToken: z.string().min(10).max(300),
  deviceType: z.enum(DeviceType.values),
});

export const unregisterPushTokenSchema = z.object({
  pushToken: z.string().min(10).max(300),
});

export type NotificationOutput = z.output<typeof notificationOutputSchema>;
