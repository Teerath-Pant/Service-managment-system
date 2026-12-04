import { z } from "zod";

import { nonNegativeDecimalSchema } from "./decimal";
import { createCrudSchemas } from "./utils/factory";

const fields = {
  partnerId: z.uuid(),
  packageId: z.uuid(),
  customPrice: nonNegativeDecimalSchema({
    fieldName: "Custom Price",
  }).nullable(),
  isActive: z.boolean().default(true),
};

export const partnerServiceSchemas = createCrudSchemas(fields, ["partnerId"]);

export type CreatePartnerServiceInput = z.input<
  typeof partnerServiceSchemas.createSchema
>;
export type UpdatePartnerServiceInput = z.input<
  typeof partnerServiceSchemas.updateSchema
>;

export type CreatePartnerServiceParsed = z.output<
  typeof partnerServiceSchemas.createSchema
>;
export type UpdatePartnerServiceParsed = z.output<
  typeof partnerServiceSchemas.updateSchema
>;

export type PartnerServiceOutput = z.output<
  typeof partnerServiceSchemas.outputSchema
>;
