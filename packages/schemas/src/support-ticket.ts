import { Role, TicketPriority, TicketStatus } from "@repo/shared/enums";
import { z } from "zod";

import { offsetPaginationInputSchema } from "./pagination";

export const createTicketSchema = z.object({
  subject: z.string().trim().min(1, "Subject is required").max(200),
  description: z.string().trim().min(1, "Description is required").max(5000),
  bookingId: z.uuid().optional(),
});

export const replyTicketSchema = z.object({
  ticketId: z.uuid(),
  message: z.string().trim().min(1, "Message is required").max(5000),
});

export const listMyTicketsSchema = offsetPaginationInputSchema.extend({
  status: z.enum(TicketStatus.values).optional(),
  /** Only tickets about this booking. */
  bookingId: z.uuid().optional(),
});

export const listAllTicketsSchema = listMyTicketsSchema.extend({
  priority: z.enum(TicketPriority.values).optional(),
  franchiseId: z.uuid().optional(),
  unassigned: z.boolean().optional(),
  assignedStaffId: z.uuid().optional(),
  sortBy: z.enum(["updatedAt", "priority"]).optional(),
});

export const updateTicketSchema = z
  .object({
    ticketId: z.uuid(),
    status: z.enum(TicketStatus.values).optional(),
    priority: z.enum(TicketPriority.values).optional(),
    // null = assign hata do
    assignedStaffId: z.uuid().nullable().optional(),
    // Sirf admin: bina franchise wala ticket kisi franchise ko do
    franchiseId: z.uuid().optional(),
  })
  .refine((v) => v.status !== undefined || v.priority !== undefined || v.assignedStaffId !== undefined ||
      v.franchiseId !== undefined, {
    message: "Provide at least one field to update",
  });

export const ticketOutputSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  bookingId: z.uuid().nullable(),
  franchiseId: z.uuid().nullable(),
  assignedStaffId: z.uuid().nullable(),
  subject: z.string(),
  description: z.string(),
  status: z.enum(TicketStatus.values),
  priority: z.enum(TicketPriority.values),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const adminTicketOutputSchema = ticketOutputSchema.extend({
  userName: z.string(),
  userEmail: z.string(),
  userRole: z.enum(Role.values),
  bookingNumber: z.string().nullable(),
  franchiseName: z.string().nullable(),
  lastReplyByName: z.string().nullable().optional(),
  lastReplyByRole: z.enum(Role.values).nullable().optional(),
});

export const ticketMessageOutputSchema = z.object({
  id: z.uuid(),
  ticketId: z.uuid(),
  senderId: z.uuid(),
  senderName: z.string(),
  senderRole: z.enum(Role.values),
  message: z.string(),
  createdAt: z.date(),
});

export const ticketDetailOutputSchema = ticketOutputSchema.extend({
  bookingNumber: z.string().nullable(),
  messages: z.array(ticketMessageOutputSchema),
});

export type CreateTicketInput = z.output<typeof createTicketSchema>;
export type ReplyTicketInput = z.output<typeof replyTicketSchema>;
export type ListMyTicketsInput = z.output<typeof listMyTicketsSchema>;
export type ListAllTicketsInput = z.output<typeof listAllTicketsSchema>;
export type UpdateTicketInput = z.output<typeof updateTicketSchema>;
export type TicketOutput = z.output<typeof ticketOutputSchema>;
export type AdminTicketOutput = z.output<typeof adminTicketOutputSchema>;
export type TicketMessageOutput = z.output<typeof ticketMessageOutputSchema>;
export type TicketDetailOutput = z.output<typeof ticketDetailOutputSchema>;
