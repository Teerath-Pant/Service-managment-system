import { oc } from "@orpc/contract";
import {
  createFranchiseSchema,
  franchiseOutputSchema,
  listFranchisesSchema,
  postalCodeImpactInputSchema,
  postalCodeImpactOutputSchema,
  servedPostalCodesInputSchema,
  servedPostalCodesOutputSchema,
  sitemapFranchisesOutputSchema,
  updateFranchiseSchema,
  updateMyFranchiseSchema,
} from "@repo/schemas/franchise";
import {
  createFranchiseStaffSchema,
  franchiseStaffOutputSchema,
  listFranchiseStaffSchema,
  staffContextOutputSchema,
  updateFranchiseStaffSchema,
} from "@repo/schemas/franchise-staff";
import { idInputSchema } from "@repo/schemas/global";
import { offsetPaginationOutputSchema } from "@repo/schemas/pagination";
import { z } from "zod";

export const franchisesContract = {
  // Admin CRUD
  list: oc
    .input(listFranchisesSchema)
    .output(offsetPaginationOutputSchema(franchiseOutputSchema)),

  get: oc.input(idInputSchema).output(franchiseOutputSchema),

  create: oc.input(createFranchiseSchema).output(franchiseOutputSchema),

  update: oc.input(updateFranchiseSchema).output(franchiseOutputSchema),

  delete: oc.input(idInputSchema).output(z.object({ ok: z.literal(true) })),

  // Admin: customers and open bookings that sit in pincodes about to be removed from a franchise.
  postalCodeImpact: oc
    .input(postalCodeImpactInputSchema)
    .output(postalCodeImpactOutputSchema),

  // Public: active franchise cities and one sample service for the HTML sitemap.
  sitemap: oc.output(sitemapFranchisesOutputSchema),

  // Any signed-in user: which of these postal codes is served by an active franchise.
  servedPostalCodes: oc
    .input(servedPostalCodesInputSchema)
    .output(servedPostalCodesOutputSchema),

  // Logged-in Franchise Owner
  getMy: oc.output(franchiseOutputSchema),

  updateMy: oc.input(updateMyFranchiseSchema).output(franchiseOutputSchema),

  // Franchise Owner managing Staff Members
  staff: {
    list: oc
      .input(listFranchiseStaffSchema)
      .output(offsetPaginationOutputSchema(franchiseStaffOutputSchema)),

    create: oc
      .input(createFranchiseStaffSchema)
      .output(franchiseStaffOutputSchema),

    update: oc
      .input(updateFranchiseStaffSchema)
      .output(franchiseStaffOutputSchema),

    delete: oc.input(idInputSchema).output(z.object({ ok: z.literal(true) })),
  },

  // Logged-in Staff Member profile & permissions
  staffMe: oc.output(staffContextOutputSchema),
};
