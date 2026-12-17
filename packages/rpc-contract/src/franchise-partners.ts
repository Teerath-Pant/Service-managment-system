import { oc } from "@orpc/contract";
import {
  franchisePartnerDetailsOutputSchema,
  franchisePartnerListInputSchema,
  franchisePartnerOutputSchema,
  franchisePartnerUpdateInputSchema,
} from "@repo/schemas/franchise-partners";
import { idInputSchema } from "@repo/schemas/global";
import { offsetPaginationOutputSchema } from "@repo/schemas/pagination";
import { z } from "zod";

export const franchisePartnersContract = {
  list: oc
    .input(franchisePartnerListInputSchema)
    .output(offsetPaginationOutputSchema(franchisePartnerOutputSchema)),
  details: oc.input(idInputSchema).output(franchisePartnerDetailsOutputSchema),
  update: oc.input(franchisePartnerUpdateInputSchema).output(franchisePartnerOutputSchema),
  // Takes a partner offline (or back online) from the franchise side.
  setOnline: oc
    .input(z.object({ partnerId: z.uuid(), online: z.boolean() }))
    .output(z.object({ ok: z.literal(true) })),
  // Lets the partner take jobs of this service.
  assignService: oc
    .input(z.object({ partnerId: z.uuid(), packageId: z.uuid() }))
    .output(z.object({ ok: z.literal(true) })),
};
