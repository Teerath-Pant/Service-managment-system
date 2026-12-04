import { DocumentType, KycStatus } from "@repo/shared/enums";
import { z } from "zod";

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
  rejectionReason: z.string().nullable(),
};

export const partnerDocumentSchemas = createCrudSchemas(fields, [
  "partnerId",
  "verified",
  "verifiedBy",
  "verifiedAt",
  "rejectionReason",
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

export const verifyPartnerDocumentSchema = z
  .object({
    documentId: z.uuid(),
    verified: z.boolean(),
    // Required when rejecting, so the partner knows what to fix.
    reason: z.string().trim().min(3).max(300).optional(),
  })
  .refine((v) => v.verified || v.reason !== undefined, {
    path: ["reason"],
    message: "Reason is required when rejecting a document",
  });

export const kycStatusOutputSchema = z.object({
  status: z.enum(KycStatus.values),
});

export const partnerDocumentImageUrlsSchema = z.object({
  front: z.string(),
  back: z.string().nullable(),
});

export type VerifyPartnerDocumentInput = z.input<
  typeof verifyPartnerDocumentSchema
>;

export type VerifyPartnerDocumentParsed = z.output<
  typeof verifyPartnerDocumentSchema
>;
