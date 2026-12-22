import { Gender } from "@repo/shared/enums";
import { z } from "zod";

import { createCrudSchemas } from "./utils/factory";

const fields = {
  userId: z.uuid(),
  gender: z.enum(Gender.values).nullable(),
  dob: z.iso.date().nullable(),
  defaultAddressId: z.uuid().nullable(),
};

export const customerProfileSchemas = createCrudSchemas(fields, [
  "userId",
  "defaultAddressId",
]);

export const customerProfileOutputSchema =
  customerProfileSchemas.outputSchema.extend({
    name: z.string(),
    email: z.email(),
    phone: z.string().nullable(),
    image: z.string().nullable(),
  });

export const customerProfileListOutputSchema =
  customerProfileSchemas.outputSchema.extend({
    name: z.string(),
    email: z.email(),
    // The franchise of the customer's default address (else newest), by its pincode.
    // Null: no address yet, or no franchise serves that pincode.
    franchiseName: z.string().nullable(),
  });

export const updateCustomerProfileSchema = z.object({
  id: z.uuid(),
  name: z.string().optional(),
  phone: z.string().nullable().optional(),
  image: z.string().nullable().optional(),
  gender: z.enum(Gender.values).nullable().optional(),
  dob: z.iso.date().nullable().optional(),
  defaultAddressId: z.uuid().nullable().optional(),
});

export type UpdateCustomerProfileInput = z.input<
  typeof updateCustomerProfileSchema
>;

export type UpdateCustomerProfileParsed = z.output<
  typeof updateCustomerProfileSchema
>;

export type CustomerProfileOutput = z.output<
  typeof customerProfileOutputSchema
>;

export type CustomerProfileListOutput = z.output<
  typeof customerProfileListOutputSchema
>;
