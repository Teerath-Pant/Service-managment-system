import { z } from "zod";

const latitudeSchema = z.string().refine((v) => {
  const n = Number(v);
  return v.trim() !== "" && !Number.isNaN(n) && n >= -90 && n <= 90;
}, "Latitude must be a valid number between -90 and 90");

const longitudeSchema = z.string().refine((v) => {
  const n = Number(v);
  return v.trim() !== "" && !Number.isNaN(n) && n >= -180 && n <= 180;
}, "Longitude must be a valid number between -180 and 180");

// The partner sets their base point once and how far they will travel.
export const partnerLocationUpsertSchema = z.object({
  latitude: latitudeSchema,
  longitude: longitudeSchema,
  serviceRadiusKm: z.number().int().min(1).max(25).default(10),
});

export const partnerLocationOutputSchema = z.object({
  partnerId: z.uuid(),
  latitude: z.string(),
  longitude: z.string(),
  serviceRadiusKm: z.number().int(),
});

export type PartnerLocationUpsertInput = z.input<
  typeof partnerLocationUpsertSchema
>;
export type PartnerLocationUpsertParsed = z.output<
  typeof partnerLocationUpsertSchema
>;

export type PartnerLocationOutput = z.output<
  typeof partnerLocationOutputSchema
>;
