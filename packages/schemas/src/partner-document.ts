import { DocumentType } from "@repo/shared/enums";
import z from "zod";

import { createCrudSchemas } from "./utils/factory";

const fields = {
  partnerId: z.uuid(),
  documentType: z.enum(DocumentType.values),
  documentNumber: z.string().min(1),
  frontImage: z.string().min(1),
  backImage: z.string().nullable(),
  verified: z.boolean(),
  verifiedBy: z.uuid().nullable(),
  verifiedAt: z.date().nullable(),
};

export const partnerDocumentSchemas = createCrudSchemas(fields, [
  "partnerId",
  "verified",
  "verifiedBy",
  "verifiedAt",
]);

export type CreatePartnerDocumentInput = z.input<
  typeof partnerDocumentSchemas.createSchema
>;
export type UpdatePartnerDocumentInput = z.input<
  typeof partnerDocumentSchemas.updateSchema
>;

export type CreatePartnerDocumentParsed = z.output<
  typeof partnerDocumentSchemas.createSchema
>;

export type PartnerDocumentOutput = z.output<
  typeof partnerDocumentSchemas.outputSchema
>;

export const verifyPartnerDocumentSchema = z.object({
  documentId: z.uuid(),
  verified: z.boolean(),
});

export type VerifyPartnerDocumentInput = z.input<
  typeof verifyPartnerDocumentSchema
>;

export type VerifyPartnerDocumentParsed = z.output<
  typeof verifyPartnerDocumentSchema
>;
