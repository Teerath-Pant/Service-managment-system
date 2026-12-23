import { oc } from "@orpc/contract";
import { idInputSchema } from "@repo/schemas/global";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";
import {
  partnerAvailabilityBulkUpsertSchema,
  partnerAvailabilityOutputSchema,
  partnerAvailabilityUpsertSchema,
} from "@repo/schemas/partner-availability";
import { partnerBankAccountSchemas } from "@repo/schemas/partner-bank-account";
import {
  createPartnerDocumentSchema,
  kycStatusOutputSchema,
  partnerDocumentImageUrlsSchema,
  partnerDocumentSchemas,
  verifyPartnerDocumentSchema,
} from "@repo/schemas/partner-document";
import {
  partnerLocationOutputSchema,
  partnerLocationUpsertSchema,
} from "@repo/schemas/partner-location";
import {
  partnerProfileSchemas,
  partnerProfileListOutputSchema,
  partnerRegisterSchema,
  updatePartnerApprovalStatusSchema,
  updatePartnerStatusSchema,
} from "@repo/schemas/partner-profile";
import {
  commissionOutputSchema,
  setCommissionSchema,
} from "@repo/schemas/partner-profile";
import { KycStatus, PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";
import { z } from "zod";

export const partnerProfilesContract = {
  // --- Profile ---
  // Public: creates a brand-new partner account (never upgrades a customer).
  register: oc
    .input(partnerRegisterSchema)
    .output(z.object({ ok: z.literal(true) })),

  getMy: oc.output(partnerProfileSchemas.outputSchema),

  updateProfile: oc
    .input(partnerProfileSchemas.updateSchema)
    .output(partnerProfileSchemas.outputSchema),

  toggleOnlineStatus: oc
    .input(z.object({ online: z.boolean() }))
    .output(partnerProfileSchemas.outputSchema),

  // --- Documents ---
  addDocument: oc
    .input(createPartnerDocumentSchema)
    .output(partnerDocumentSchemas.outputSchema),

  listDocuments: oc.output(z.array(partnerDocumentSchemas.outputSchema)),

  // Only unverified documents can be removed (to re-upload after a rejection).
  deleteDocument: oc
    .input(idInputSchema)
    .output(z.object({ ok: z.literal(true) })),

  getKycStatus: oc.output(kycStatusOutputSchema),

  // --- Bank accounts ---
  addBankAccount: oc
    .input(partnerBankAccountSchemas.createSchema)
    .output(partnerBankAccountSchemas.outputSchema),

  removeBankAccount: oc
    .input(idInputSchema)
    .output(partnerBankAccountSchemas.outputSchema),

  listBankAccounts: oc.output(z.array(partnerBankAccountSchemas.outputSchema)),

  setPrimaryBankAccount: oc
    .input(idInputSchema)
    .output(partnerBankAccountSchemas.outputSchema),

  // --- Availability ---
  upsertAvailability: oc
    .input(partnerAvailabilityUpsertSchema)
    .output(partnerAvailabilityOutputSchema),

  bulkUpsertAvailability: oc
    .input(partnerAvailabilityBulkUpsertSchema)
    .output(z.array(partnerAvailabilityOutputSchema)),

  listAvailability: oc.output(z.array(partnerAvailabilityOutputSchema)),

  // --- Location ---
  getLocation: oc.output(partnerLocationOutputSchema.nullable()),
  updateLocation: oc
    .input(partnerLocationUpsertSchema)
    .output(partnerLocationOutputSchema),

  // --- Admin ---
  listAll: oc
    .input(
      offsetPaginationInputSchema.extend({
        approvalStatus: z.enum(PartnerApprovalStatus.values).optional(),
        // Where the partner's documents stand (the staff verification queue).
        kycStatus: z.enum(KycStatus.values).optional(),
        status: z.enum(PartnerStatus.values).optional(),
        bookingId: z.uuid().optional(),
      })
    )
    .output(offsetPaginationOutputSchema(partnerProfileListOutputSchema)),

  get: oc.input(idInputSchema).output(partnerProfileSchemas.outputSchema),

  listDocumentsByPartnerId: oc
    .input(z.object({ partnerId: z.uuid() }))
    .output(z.array(partnerDocumentSchemas.outputSchema)),

  updateApprovalStatus: oc
    .input(updatePartnerApprovalStatusSchema)
    .output(partnerProfileSchemas.outputSchema),

  updateStatus: oc
    .input(updatePartnerStatusSchema)
    .output(partnerProfileSchemas.outputSchema),

  // One commission for every partner (existing and new), set by the admin.
  getCommission: oc.output(commissionOutputSchema),

  setCommission: oc.input(setCommissionSchema).output(commissionOutputSchema),

  // Short-lived signed links; documents live in the private bucket.
  getDocumentImageUrls: oc
    .input(idInputSchema)
    .output(partnerDocumentImageUrlsSchema),

  verifyDocument: oc
    .input(verifyPartnerDocumentSchema)
    .output(partnerDocumentSchemas.outputSchema),
};
