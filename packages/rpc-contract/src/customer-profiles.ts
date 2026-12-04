import { oc } from "@orpc/contract";
import {
  customerProfileListOutputSchema,
  customerProfileOutputSchema,
  updateCustomerProfileSchema,
} from "@repo/schemas/customer-profile";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";

export const customerProfilesContract = {
  update: oc
    .input(updateCustomerProfileSchema)
    .output(customerProfileOutputSchema),

  getMy: oc.output(customerProfileOutputSchema),

  // Admin
  listAll: oc
    .input(offsetPaginationInputSchema)
    .output(offsetPaginationOutputSchema(customerProfileListOutputSchema)),
};
