import { PartnerAreaRequestStatus } from "@repo/shared/enums";
import { z } from "zod";

import { postalCodeSchema } from "./postal-code";

export const partnerAreaRequestOutputSchema = z.object({
  id: z.uuid(),
  partnerId: z.uuid(),
  partnerName: z.string(),
  partnerPhone: z.string(),
  fromPostalCode: z.string().nullable(),
  fromFranchiseName: z.string().nullable(),
  toPostalCode: z.string(),
  toFranchiseName: z.string().nullable(),
  status: z.enum(PartnerAreaRequestStatus.values),
  rejectionReason: z.string().nullable(),
  reviewedAt: z.date().nullable(),
  createdAt: z.date(),
});

export type PartnerAreaRequestOutput = z.output<
  typeof partnerAreaRequestOutputSchema
>;

export const requestAreaChangeSchema = z.object({
  postalCode: postalCodeSchema,
});

export const reviewAreaRequestSchema = z.discriminatedUnion("approve", [
  z.object({ id: z.uuid(), approve: z.literal(true) }),
  z.object({
    id: z.uuid(),
    approve: z.literal(false),
    reason: z.string().trim().min(3, "Tell the partner why").max(300),
  }),
]);
