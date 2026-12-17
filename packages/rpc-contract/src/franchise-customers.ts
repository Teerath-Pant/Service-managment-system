import { oc } from "@orpc/contract";
import {
  franchiseCustomerDetailsOutputSchema,
  franchiseCustomerListInputSchema,
  franchiseCustomerOutputSchema,
} from "@repo/schemas/franchise-customers";
import { idInputSchema } from "@repo/schemas/global";
import { offsetPaginationOutputSchema } from "@repo/schemas/pagination";

export const franchiseCustomersContract = {
  list: oc
    .input(franchiseCustomerListInputSchema)
    .output(offsetPaginationOutputSchema(franchiseCustomerOutputSchema)),
  details: oc.input(idInputSchema).output(franchiseCustomerDetailsOutputSchema),
};
