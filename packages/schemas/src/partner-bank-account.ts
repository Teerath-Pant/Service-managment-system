import { z } from "zod";

import { createCrudSchemas } from "./utils/factory";

const fields = {
  partnerId: z.uuid(),
  accountHolderName: z.string().min(1),
  accountNumber: z.string().min(1),
  ifscCode: z.string().min(1),
  bankName: z.string().min(1),
  isPrimary: z.boolean().default(false),
  verified: z.boolean(),
};

export const partnerBankAccountSchemas = createCrudSchemas(fields, [
  "partnerId",
  "verified",
]);

export type CreatePartnerBankAccountInput = z.input<
  typeof partnerBankAccountSchemas.createSchema
>;
export type UpdatePartnerBankAccountInput = z.input<
  typeof partnerBankAccountSchemas.updateSchema
>;

export type CreatePartnerBankAccountParsed = z.output<
  typeof partnerBankAccountSchemas.createSchema
>;
export type UpdatePartnerBankAccountParsed = z.output<
  typeof partnerBankAccountSchemas.updateSchema
>;

export type PartnerBankAccountOutput = z.output<
  typeof partnerBankAccountSchemas.outputSchema
>;
