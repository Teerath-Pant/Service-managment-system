import { oc } from "@orpc/contract";
import {
  franchiseServiceOutputSchema,
  listFranchiseServicesSchema,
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

  // "Sab select": ek saath kai packages
  setMany: oc
    .input(setManyFranchiseServiceStatusSchema)
    .output(setManyFranchiseServiceStatusOutputSchema),
};