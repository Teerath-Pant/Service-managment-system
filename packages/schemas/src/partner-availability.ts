import { DayOfWeek } from "@repo/shared/enums";
import { z } from "zod";

const timeSchema = z
  .string()
  .regex(/^\d{2}:\d{2}$/u, "Time must be in HH:MM format (24-hour)");

export const partnerAvailabilityUpsertSchema = z.object({
  dayOfWeek: z.enum(DayOfWeek.values),
  startTime: timeSchema,
  endTime: timeSchema,
  isAvailable: z.boolean().default(true),
});

export const partnerAvailabilityBulkUpsertSchema = z.object({
  slots: z.array(partnerAvailabilityUpsertSchema).min(1).max(7),
});

export const partnerAvailabilityOutputSchema = z.object({
  id: z.uuid(),
  partnerId: z.uuid(),
  dayOfWeek: z.enum(DayOfWeek.values),
  startTime: z.string(),
  endTime: z.string(),
  isAvailable: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type PartnerAvailabilityUpsertInput = z.input<
  typeof partnerAvailabilityUpsertSchema
>;
export type PartnerAvailabilityUpsertParsed = z.output<
  typeof partnerAvailabilityUpsertSchema
>;

export type PartnerAvailabilityBulkUpsertInput = z.input<
  typeof partnerAvailabilityBulkUpsertSchema
>;
export type PartnerAvailabilityBulkUpsertParsed = z.output<
  typeof partnerAvailabilityBulkUpsertSchema
>;

export type PartnerAvailabilityOutput = z.output<
  typeof partnerAvailabilityOutputSchema
>;
