import { o } from "@/rpc";
import {
  adminProcedure,
  partnerProcedure,
  publicProcedure,
} from "@/rpc/procedures";

import { NotificationEvents } from "@/modules/notifications/events";

import { PartnerProfileService } from "./service";

export const partnerProfilesRouter = o.partners.profile.router({
  // Profile
  register: publicProcedure.partners.profile.register.handler(
    async ({ input }) => await PartnerProfileService.register(input)
  ),

  getMy: partnerProcedure.partners.profile.getMy.handler(
    async ({ context }) => await PartnerProfileService.getMy(context.user.id)
  ),

  updateProfile: partnerProcedure.partners.profile.updateProfile.handler(
    async ({ input, context }) =>
      await PartnerProfileService.updateProfile(input, context.user.id)
  ),

  toggleOnlineStatus:
    partnerProcedure.partners.profile.toggleOnlineStatus.handler(
      async ({ input, context }) =>
        await PartnerProfileService.toggleOnlineStatus(
          input.online,
          context.user.id
        )
    ),

  // Documents
  addDocument: partnerProcedure.partners.profile.addDocument.handler(
    async ({ input, context }) =>
      await PartnerProfileService.addDocument(input, context.user.id)
  ),

  deleteDocument: partnerProcedure.partners.profile.deleteDocument.handler(
    async ({ input, context }) =>
      await PartnerProfileService.deleteDocument(input.id, context.user.id)
  ),

  getKycStatus: partnerProcedure.partners.profile.getKycStatus.handler(
    async ({ context }) => await PartnerProfileService.getKycStatus(context.user.id)
  ),

  listDocuments: partnerProcedure.partners.profile.listDocuments.handler(
    async ({ context }) =>
      await PartnerProfileService.listDocuments(context.user.id)
  ),

  // Bank accounts
  addBankAccount: partnerProcedure.partners.profile.addBankAccount.handler(
    async ({ input, context }) =>
      await PartnerProfileService.addBankAccount(input, context.user.id)
  ),

  removeBankAccount:
    partnerProcedure.partners.profile.removeBankAccount.handler(
      async ({ input, context }) =>
        await PartnerProfileService.removeBankAccount(input.id, context.user.id)
    ),

  listBankAccounts: partnerProcedure.partners.profile.listBankAccounts.handler(
    async ({ context }) =>
      await PartnerProfileService.listBankAccounts(context.user.id)
  ),

  setPrimaryBankAccount:
    partnerProcedure.partners.profile.setPrimaryBankAccount.handler(
      async ({ input, context }) =>
        await PartnerProfileService.setPrimaryBankAccount(
          input.id,
          context.user.id
        )
    ),

  // Availability
  upsertAvailability:
    partnerProcedure.partners.profile.upsertAvailability.handler(
      async ({ input, context }) =>
        await PartnerProfileService.upsertAvailability(input, context.user.id)
    ),

  bulkUpsertAvailability:
    partnerProcedure.partners.profile.bulkUpsertAvailability.handler(
      async ({ input, context }) =>
        await PartnerProfileService.bulkUpsertAvailability(
          input,
          context.user.id
        )
    ),

  listAvailability: partnerProcedure.partners.profile.listAvailability.handler(
    async ({ context }) =>
      await PartnerProfileService.listAvailability(context.user.id)
  ),

  // Location
  getLocation: partnerProcedure.partners.profile.getLocation.handler(
    async ({ context }) => await PartnerProfileService.getLocation(context.user.id)
  ),

  updateLocation: partnerProcedure.partners.profile.updateLocation.handler(
    async ({ input, context }) =>
      await PartnerProfileService.updateLocation(input, context.user.id)
  ),

  // Admin
  listAll: adminProcedure.partners.profile.listAll.handler(
    async ({ input }) => await PartnerProfileService.listAll(input)
  ),

  get: adminProcedure.partners.profile.get.handler(
    async ({ input }) => await PartnerProfileService.get(input.id)
  ),

  listDocumentsByPartnerId:
    adminProcedure.partners.profile.listDocumentsByPartnerId.handler(
      async ({ input }) =>
        await PartnerProfileService.listDocumentsByPartnerId(input.partnerId)
    ),

  updateApprovalStatus:
    adminProcedure.partners.profile.updateApprovalStatus.handler(
      async ({ input }) => {
        const result = await PartnerProfileService.updateApprovalStatus(
          input.partnerId,
          input.approvalStatus
        );
        void NotificationEvents.partnerApprovalChanged(
          input.partnerId,
          input.approvalStatus
        );
        return result;
      }
    ),

  updateStatus: adminProcedure.partners.profile.updateStatus.handler(
    async ({ input }) =>
      await PartnerProfileService.updateStatus(input.partnerId, input.status)
  ),

  getCommission: adminProcedure.partners.profile.getCommission.handler(
    async () => await PartnerProfileService.getCommission()
  ),

  setCommission: adminProcedure.partners.profile.setCommission.handler(
    async ({ input }) =>
      await PartnerProfileService.setCommission(input.commissionPercentage)
  ),

  getDocumentImageUrls:
    adminProcedure.partners.profile.getDocumentImageUrls.handler(
      async ({ input }) =>
        await PartnerProfileService.getDocumentImageUrls(input.id)
    ),

  verifyDocument: adminProcedure.partners.profile.verifyDocument.handler(
    async ({ input, context }) => {
      const result = await PartnerProfileService.verifyDocument(
        input.documentId,
        input.verified,
        context.user.id,
        input.reason
      );
      void NotificationEvents.documentVerified(
        input.documentId,
        input.verified,
        input.reason
      );
      return result;
    }
  ),
});
