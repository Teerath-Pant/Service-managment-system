import { oc } from "@orpc/contract";
import { idInputSchema } from "@repo/schemas/global";
import { offsetPaginationOutputSchema } from "@repo/schemas/pagination";
import {
  adminTicketOutputSchema,
  createTicketSchema,
  listAllTicketsSchema,
  listMyTicketsSchema,
  replyTicketSchema,
  ticketDetailOutputSchema,
  ticketMessageOutputSchema,
  ticketOutputSchema,
  updateTicketSchema,
} from "@repo/schemas/support-ticket";

export const supportContract = {
  // Customer / partner
  create: oc.input(createTicketSchema).output(ticketOutputSchema),
  listMine: oc
    .input(listMyTicketsSchema)
    .output(offsetPaginationOutputSchema(ticketOutputSchema)),
  get: oc.input(idInputSchema).output(ticketDetailOutputSchema),
  reply: oc.input(replyTicketSchema).output(ticketMessageOutputSchema),
  close: oc.input(idInputSchema).output(ticketOutputSchema),
  // Admin
  listAll: oc
    .input(listAllTicketsSchema)
    .output(offsetPaginationOutputSchema(adminTicketOutputSchema)),
  update: oc.input(updateTicketSchema).output(ticketOutputSchema),
};
