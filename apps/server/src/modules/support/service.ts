import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  bookingAssignments,
  bookings,
  partnerProfiles,
  supportMessages,
  supportTickets,
  users,
} from "@repo/db/schema";
import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import type {
  AdminTicketOutput,
  CreateTicketInput,
  ListAllTicketsInput,
  ListMyTicketsInput,
  ReplyTicketInput,
  TicketDetailOutput,
  TicketMessageOutput,
  TicketOutput,
  UpdateTicketInput,
} from "@repo/schemas/support-ticket";
import { TicketStatus } from "@repo/shared/enums";
import { and, asc, count, desc, eq } from "drizzle-orm";

import { paginate } from "@/utils/pagination";

export type Actor = { id: string; isAdmin: boolean };

const notFound = () =>
  new DatabaseError("Ticket not found", "NOT_FOUND", "supportTickets");

// Non-owners get NOT_FOUND (not FORBIDDEN) so ticket ids can't be probed.
async function getTicketFor(ticketId: string, actor: Actor) {
  const [ticket] = await db
    .select()
    .from(supportTickets)
    .where(eq(supportTickets.id, ticketId))
    .limit(1);

  if (!ticket || (!actor.isAdmin && ticket.userId !== actor.id)) {
    throw notFound();
  }
  return ticket;
}

// A ticket may only point at a booking the user is part of (as customer or partner).
async function assertBookingBelongsTo(bookingId: string, userId: string) {
  const [asCustomer] = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(and(eq(bookings.id, bookingId), eq(bookings.customerId, userId)))
    .limit(1);

  if (asCustomer) {
    return;
  }

  const [asPartner] = await db
    .select({ id: bookingAssignments.id })
    .from(bookingAssignments)
    .innerJoin(
      partnerProfiles,
      eq(partnerProfiles.id, bookingAssignments.partnerId)
    )
    .where(
      and(
        eq(bookingAssignments.bookingId, bookingId),
        eq(partnerProfiles.userId, userId)
      )
    )
    .limit(1);

  if (!asPartner) {
    throw new ORPCError("BAD_REQUEST", {
      message: "That booking does not belong to you",
    });
  }
}

export const SupportService = {
  create: async (
    input: CreateTicketInput,
    actor: Actor
  ): Promise<TicketOutput> => {
    if (input.bookingId !== undefined && !actor.isAdmin) {
      await assertBookingBelongsTo(input.bookingId, actor.id);
    }

    const [ticket] = await db
      .insert(supportTickets)
      .values({
        userId: actor.id,
        bookingId: input.bookingId ?? null,
        subject: input.subject,
        description: input.description,
      })
      .returning();

    if (!ticket) {
      throw new DatabaseError(
        "Failed to create ticket",
        "INSERT_FAILED",
        "supportTickets"
      );
    }
    return ticket;
  },

  listMine: async (
    input: ListMyTicketsInput,
    userId: string
  ): Promise<OffsetPaginationResult<TicketOutput>> => {
    const where = and(
      eq(supportTickets.userId, userId),
      input.status === undefined
        ? undefined
        : eq(supportTickets.status, input.status),
      input.bookingId === undefined
        ? undefined
        : eq(supportTickets.bookingId, input.bookingId)
    );

    return await paginate({
      query: db
        .select()
        .from(supportTickets)
        .where(where)
        .orderBy(desc(supportTickets.updatedAt)),
      countQuery: db.select({ value: count() }).from(supportTickets).where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
  },

  listAll: async (
    input: ListAllTicketsInput
  ): Promise<OffsetPaginationResult<AdminTicketOutput>> => {
    const where = and(
      input.status === undefined
        ? undefined
        : eq(supportTickets.status, input.status),
      input.priority === undefined
        ? undefined
        : eq(supportTickets.priority, input.priority)
    );

    return await paginate({
      query: db
        .select({
          id: supportTickets.id,
          userId: supportTickets.userId,
          bookingId: supportTickets.bookingId,
          subject: supportTickets.subject,
          description: supportTickets.description,
          status: supportTickets.status,
          priority: supportTickets.priority,
          createdAt: supportTickets.createdAt,
          updatedAt: supportTickets.updatedAt,
          userName: users.name,
          userEmail: users.email,
          userRole: users.role,
          bookingNumber: bookings.bookingNumber,
        })
        .from(supportTickets)
        .innerJoin(users, eq(users.id, supportTickets.userId))
        .leftJoin(bookings, eq(bookings.id, supportTickets.bookingId))
        .where(where)
        .orderBy(desc(supportTickets.updatedAt)),
      countQuery: db.select({ value: count() }).from(supportTickets).where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
  },

  get: async (ticketId: string, actor: Actor): Promise<TicketDetailOutput> => {
    const ticket = await getTicketFor(ticketId, actor);

    const messages = await db
      .select({
        id: supportMessages.id,
        ticketId: supportMessages.ticketId,
        senderId: supportMessages.senderId,
        senderName: users.name,
        senderRole: users.role,
        message: supportMessages.message,
        createdAt: supportMessages.createdAt,
      })
      .from(supportMessages)
      .innerJoin(users, eq(users.id, supportMessages.senderId))
      .where(eq(supportMessages.ticketId, ticketId))
      .orderBy(asc(supportMessages.createdAt));

    let bookingNumber: string | null = null;
    if (ticket.bookingId !== null) {
      const [b] = await db
        .select({ n: bookings.bookingNumber })
        .from(bookings)
        .where(eq(bookings.id, ticket.bookingId))
        .limit(1);
      bookingNumber = b?.n ?? null;
    }

    return { ...ticket, bookingNumber, messages };
  },

  reply: async (
    input: ReplyTicketInput,
    actor: Actor
  ): Promise<TicketMessageOutput> => {
    const ticket = await getTicketFor(input.ticketId, actor);

    if (ticket.status === TicketStatus.closed) {
      throw new ORPCError("BAD_REQUEST", {
        message: "This ticket is closed. Please open a new one.",
      });
    }

    return await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(supportMessages)
        .values({
          ticketId: ticket.id,
          senderId: actor.id,
          message: input.message,
        })
        .returning();

      if (!row) {
        throw new DatabaseError(
          "Failed to send message",
          "INSERT_FAILED",
          "supportMessages"
        );
      }

      // Admin picks up an open ticket -> in_progress.
      // Owner replies to a resolved ticket -> reopened.
      let status = ticket.status;
      if (actor.isAdmin && ticket.status === TicketStatus.open) {
        status = TicketStatus.in_progress;
      } else if (!actor.isAdmin && ticket.status === TicketStatus.resolved) {
        status = TicketStatus.open;
      }

      await tx
        .update(supportTickets)
        .set({ status, updatedAt: new Date() })
        .where(eq(supportTickets.id, ticket.id));

      const [sender] = await tx
        .select({ name: users.name, role: users.role })
        .from(users)
        .where(eq(users.id, actor.id))
        .limit(1);

      return {
        ...row,
        senderName: sender?.name ?? "",
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        senderRole: (sender?.role ?? "customer") as TicketMessageOutput["senderRole"],
      };
    });
  },

  close: async (ticketId: string, actor: Actor): Promise<TicketOutput> => {
    await getTicketFor(ticketId, actor);

    const [updated] = await db
      .update(supportTickets)
      .set({ status: TicketStatus.closed })
      .where(eq(supportTickets.id, ticketId))
      .returning();

    if (!updated) {
      throw notFound();
    }
    return updated;
  },

  update: async (input: UpdateTicketInput): Promise<TicketOutput> => {
    const [updated] = await db
      .update(supportTickets)
      .set({
        ...(input.status === undefined ? {} : { status: input.status }),
        ...(input.priority === undefined ? {} : { priority: input.priority }),
      })
      .where(eq(supportTickets.id, input.ticketId))
      .returning();

    if (!updated) {
      throw notFound();
    }
    return updated;
  },
};
