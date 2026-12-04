import z from "zod";

import { createCrudSchemas } from "./utils/factory";

const addressFields = {
  userId: z.uuid(),
  label: z.string().nullable(),
  fullName: z.string(),
  phone: z.string(),
  addressLine1: z.string(),
  addressLine2: z.string().nullable(),
  landmark: z.string().nullable(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  postalCode: z.string(),
  latitude: z
    .string()
    .refine((v) => {
      const n = Number(v);
      return !Number.isNaN(n) && n >= -90 && n <= 90;
    }, "Latitude must be a valid number between -90 and 90")
    .nullable(),
  longitude: z
    .string()
    .refine((v) => {
      const n = Number(v);
      return !Number.isNaN(n) && n >= -180 && n <= 180;
    }, "Longitude must be a valid number between -180 and 180")
    .nullable(),
  isDefault: z.boolean(),
};

export const addressSchemas = createCrudSchemas(addressFields, ["userId"]);

export type CreateAddressInput = z.input<typeof addressSchemas.createSchema>;
export type UpdateAddressInput = z.input<typeof addressSchemas.updateSchema>;

export type CreateAddressParsed = z.output<typeof addressSchemas.createSchema>;
export type UpdateAddressParsed = z.output<typeof addressSchemas.updateSchema>;

export type AddressOutput = z.output<typeof addressSchemas.outputSchema>;
