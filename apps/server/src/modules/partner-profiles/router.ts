import { StaffPermission } from "@repo/shared/enums";
import { o } from "@/rpc";
import {
  adminProcedure,
  operatorProcedure,
  partnerProcedure,
  publicProcedure,
  resolveOperatorFranchiseId,
} from "@/rpc/procedures";

import { NotificationEvents } from "@/modules/notifications/events";

import { PartnerAreaRequestService } from "./area-requests";
import { PartnerProfileService } from "./service";

const partnerOps = operatorProcedure(
  StaffPermission.manage_partners,
  StaffPermission.verify_partners
);
// Approving a partner and verifying KYC documents need "Verify Partner KYC" itself;
// "Partners" (manage_partners) alone is not enough. Admin and the franchise owner are not bound by it.
const verifyPartnerOps = operatorProcedure(StaffPermission.verify_partners);
// Changing a partner's active/inactive status needs "Partners" itself.
const managePartnerOps = operatorProcedure(StaffPermission.manage_partners);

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

  // Admin / Franchise / Staff
  listAll: partnerOps.partners.profile.listAll.handler(
    async ({ input, context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        [StaffPermission.manage_partners, StaffPermission.verify_partners]
      );
      return await PartnerProfileService.listAll(input, franchiseId);
    }
  ),

  get: partnerOps.partners.profile.get.handler(async ({ input, context }) => {
    const franchiseId = await resolveOperatorFranchiseId(
      context.user.id,
      context.user.role,
      [StaffPermission.manage_partners, StaffPermission.verify_partners]
    );
    return await PartnerProfileService.get(input.id, franchiseId);
  }),

  listDocumentsByPartnerId:
    partnerOps.partners.profile.listDocumentsByPartnerId.handler(
      async ({ input, context }) => {
        const franchiseId = await resolveOperatorFranchiseId(
          context.user.id,
          context.user.role,
          [StaffPermission.manage_partners, StaffPermission.verify_partners]
        );
        return await PartnerProfileService.listDocumentsByPartnerId(
          input.partnerId,
          franchiseId
        );
      }
    ),

  updateApprovalStatus:
    verifyPartnerOps.partners.profile.updateApprovalStatus.handler(
      async ({ input, context }) => {
        const franchiseId = await resolveOperatorFranchiseId(
          context.user.id,
          context.user.role,
          [StaffPermission.verify_partners]
        );
        const result = await PartnerProfileService.updateApprovalStatus(
          input.partnerId,
          input.approvalStatus,
          context.user.id,
          franchiseId
        );
        void NotificationEvents.partnerApprovalChanged(
          input.partnerId,
          input.approvalStatus
        );
        return result;
      }
    ),

  updateStatus: managePartnerOps.partners.profile.updateStatus.handler(
    async ({ input, context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        [StaffPermission.manage_partners]
      );
      return await PartnerProfileService.updateStatus(
        input.partnerId,
        input.status,
        franchiseId
      );
    }
  ),

  // Work area: the partner asks, only an admin approves.
  getMyAreaRequest: partnerProcedure.partners.profile.getMyAreaRequest.handler(
    async ({ context }) => await PartnerAreaRequestService.getMy(context.user.id)
  ),

  requestAreaChange: partnerProcedure.partners.profile.requestAreaChange.handler(
    async ({ input, context }) =>
      await PartnerAreaRequestService.request(input.postalCode, context.user.id)
  ),

  cancelAreaRequest: partnerProcedure.partners.profile.cancelAreaRequest.handler(
    async ({ context }) => await PartnerAreaRequestService.cancel(context.user.id)
  ),

  listAreaRequests: adminProcedure.partners.profile.listAreaRequests.handler(
    async ({ input }) => await PartnerAreaRequestService.list(input)
  ),

  reviewAreaRequest: adminProcedure.partners.profile.reviewAreaRequest.handler(
    async ({ input, context }) =>
      await PartnerAreaRequestService.review(input, context.user.id)
  ),

  getCommission: adminProcedure.partners.profile.getCommission.handler(
    async () => await PartnerProfileService.getCommission()
  ),

  setCommission: adminProcedure.partners.profile.setCommission.handler(
    async ({ input }) =>
      await PartnerProfileService.setCommission(input.commissionPercentage)
  ),

  getDocumentImageUrls:
    verifyPartnerOps.partners.profile.getDocumentImageUrls.handler(
      async ({ input, context }) => {
        const franchiseId = await resolveOperatorFranchiseId(
          context.user.id,
          context.user.role,
          [StaffPermission.verify_partners]
        );
        return await PartnerProfileService.getDocumentImageUrls(
          input.id,
          franchiseId
        );
      }
    ),

  verifyDocument: verifyPartnerOps.partners.profile.verifyDocument.handler(
    async ({ input, context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        [StaffPermission.verify_partners]
      );
      const result = await PartnerProfileService.verifyDocument(
        input.documentId,
        input.verified,
        context.user.id,
        input.reason,
        franchiseId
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
