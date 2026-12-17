import { oc } from "@orpc/contract";
import {
  franchiseServiceOutputSchema,
  listFranchiseServicesSchema,
  setFranchiseServicePriceOutputSchema,
  setFranchiseServicePriceSchema,
  setFranchiseServiceStatusOutputSchema,
  setFranchiseServiceStatusSchema,
  setManyFranchiseServiceStatusOutputSchema,
  setManyFranchiseServiceStatusSchema,
} from "@repo/schemas/franchise-service";
import { offsetPaginationOutputSchema } from "@repo/schemas/pagination";

export const franchiseServicesContract = {
  list: oc
    .input(listFranchiseServicesSchema)
    .output(offsetPaginationOutputSchema(franchiseServiceOutputSchema)),

  // Toggle (active/inactive), Remove (removed), Add (removed -> active)
  setStatus: oc
    .input(setFranchiseServiceStatusSchema)
    .output(setFranchiseServiceStatusOutputSchema),

  // This franchise's own price for a package (null base = global price again)
  setPrice: oc
    .input(setFranchiseServicePriceSchema)
    .output(setFranchiseServicePriceOutputSchema),

  // "Sab select": ek saath kai packages
  setMany: oc
    .input(setManyFranchiseServiceStatusSchema)
    .output(setManyFranchiseServiceStatusOutputSchema),
};