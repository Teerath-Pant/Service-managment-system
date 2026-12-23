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

// My services list: carries the package's own details, so a package the catalog
// no longer offers in this area still shows its name.
export const partnerServiceListItemSchema =
  partnerServiceSchemas.outputSchema.extend({
    packageName: z.string(),
    price: z.string(),
    /** False when the franchise (or the platform) has switched the package off. */
    available: z.boolean(),
  });

export type PartnerServiceListItem = z.output<
  typeof partnerServiceListItemSchema
>;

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
