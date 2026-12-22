import {
  documentNumberError,
  normalizeDocumentNumber,
} from "@repo/shared/document-number";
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

// What a partner may submit: the number must fit the document type, and is stored
// without spaces or dashes and in upper case ("2345 6789 0123" -> "234567890123").
export const createPartnerDocumentSchema = partnerDocumentSchemas.createSchema
  .superRefine((value, ctx) => {
    const message = documentNumberError(value.documentType, value.documentNumber);
    if (message !== null) {
      ctx.addIssue({ code: "custom", path: ["documentNumber"], message });
    }
  })
  .transform((value) => ({
    ...value,
    documentNumber: normalizeDocumentNumber(value.documentNumber),
  }));

export type CreatePartnerDocumentInput = z.input<
  typeof createPartnerDocumentSchema
>;
export type UpdatePartnerDocumentInput = z.input<
  typeof partnerDocumentSchemas.updateSchema
>;

export type CreatePartnerDocumentParsed = z.output<
  typeof createPartnerDocumentSchema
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
