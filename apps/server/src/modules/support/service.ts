import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  bookingAssignments,
  bookings,
  franchises,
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
import { TicketPriority, TicketStatus } from "@repo/shared/enums";
import { and, asc, count, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";

import { resolveFranchiseForPostalCode } from "@/lib/franchise";
import { paginate } from "@/utils/pagination";

export type Actor = {
  id: string;
  // Sirf super admin
  isAdmin: boolean;
  // Admin, franchise owner ya staff
  isOperator: boolean;
  // Owner/staff ka franchise (resolveOperatorFranchiseId se). Admin/baaki: undefined.
  franchiseId: string | undefined;
};

const notFound = () =>
  new DatabaseError("Ticket not found", "NOT_FOUND", "supportTickets");

// Dekh sakte hain: ticket ka owner, admin (sab), owner/staff (sirf apne franchise ke).
// Baaki ko NOT_FOUND (FORBIDDEN nahi) taaki ids probe na ho.
async function getTicketFor(ticketId: string, actor: Actor) {
  const [ticket] = await db
    .select()
    .from(supportTickets)
    .where(eq(supportTickets.id, ticketId))
    .limit(1);

  if (!ticket) {
    throw notFound();
  }

  const isOwner = ticket.userId === actor.id;
  const inMyFranchise =
    actor.franchiseId !== undefined && ticket.franchiseId === actor.franchiseId;

  if (!isOwner && !actor.isAdmin && !inMyFranchise) {
    throw notFound();
  }
  return ticket;
}

// Ticket kis franchise ko jayega:
// owner/staff ka apna -> booking ka -> partner ka -> customer ke default address ke pincode se -> null (admin ko).
async function franchiseForTicket(
  actor: Actor,
  bookingId: string | undefined
): Promise<string | null> {
  if (actor.franchiseId !== undefined) {
    return actor.franchiseId;
  }

  if (bookingId !== undefined) {
    const booking = await db.query.bookings.findFirst({
      where: { id: bookingId },
      columns: { franchiseId: true },
    });
    if (booking) {
      return booking.franchiseId;
    }
  }

  const partner = await db.query.partnerProfiles.findFirst({
    where: { userId: actor.id },
    columns: { franchiseId: true },
  });
  if (partner) {
    return partner.franchiseId;
  }

  const profile = await db.query.customerProfiles.findFirst({
    where: { userId: actor.id },
    with: { defaultAddress: true },
  });
  const postalCode = profile?.defaultAddress?.postalCode;
  if (postalCode === undefined) {
    return null;
  }

  try {
    return await resolveFranchiseForPostalCode(db, postalCode);
  } catch (error) {
    // Is pincode pe koi active franchise nahi: ticket admin ko jayega.
    if (error instanceof ORPCError) {
      return null;
    }
    throw error;
  }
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
    if (input.bookingId !== undefined && !actor.isOperator) {
      await assertBookingBelongsTo(input.bookingId, actor.id);
    }

    const franchiseId = await franchiseForTicket(actor, input.bookingId);

    const [ticket] = await db
      .insert(supportTickets)
      .values({
        userId: actor.id,
        bookingId: input.bookingId ?? null,
        franchiseId,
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
    input: ListAllTicketsInput,
    actor: Actor
  ): Promise<OffsetPaginationResult<AdminTicketOutput>> => {
    let franchiseFilter: SQL | undefined;
    if (actor.franchiseId !== undefined) {
      // Owner/staff: sirf apna franchise, input ka franchise filter ignore.
      franchiseFilter = eq(supportTickets.franchiseId, actor.franchiseId);
    } else if (input.unassigned === true) {
      franchiseFilter = isNull(supportTickets.franchiseId);
    } else if (input.franchiseId !== undefined) {
      franchiseFilter = eq(supportTickets.franchiseId, input.franchiseId);
    }

    const where = and(
      franchiseFilter,
      input.status === undefined
        ? undefined
        : eq(supportTickets.status, input.status),
      input.priority === undefined
        ? undefined
        : eq(supportTickets.priority, input.priority),
      input.assignedStaffId === undefined
        ? undefined
        : eq(supportTickets.assignedStaffId, input.assignedStaffId)
    );

    const priorityRank = sql<number>`CASE ${supportTickets.priority}
      WHEN ${TicketPriority.urgent} THEN 0
      WHEN ${TicketPriority.high} THEN 1
      WHEN ${TicketPriority.medium} THEN 2
      ELSE 3
    END`;

    const orderCols =
      input.sortBy === "priority"
        ? [asc(priorityRank), desc(supportTickets.updatedAt)]
        : [desc(supportTickets.updatedAt)];

    const result = await paginate({
      query: db
        .select({
          id: supportTickets.id,
          userId: supportTickets.userId,
          bookingId: supportTickets.bookingId,
          franchiseId: supportTickets.franchiseId,
          assignedStaffId: supportTickets.assignedStaffId,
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
          franchiseName: franchises.name,
        })
        .from(supportTickets)
        .innerJoin(users, eq(users.id, supportTickets.userId))
        .leftJoin(bookings, eq(bookings.id, supportTickets.bookingId))
        .leftJoin(franchises, eq(franchises.id, supportTickets.franchiseId))
        .where(where)
        .orderBy(...orderCols),
      countQuery: db.select({ value: count() }).from(supportTickets).where(where),
      page: input.page,
      pageSize: input.pageSize,
    });

    const ticketIds = result.items.map((t) => t.id);
    if (ticketIds.length === 0) {
      return result;
    }

    const recentMessages = await db
      .select({
        ticketId: supportMessages.ticketId,
        senderName: users.name,
        senderRole: users.role,
      })
      .from(supportMessages)
      .innerJoin(users, eq(users.id, supportMessages.senderId))
      .where(inArray(supportMessages.ticketId, ticketIds))
      .orderBy(desc(supportMessages.createdAt));

    const lastReplyMap = new Map<
      string,
      { senderName: string; senderRole: typeof recentMessages[number]["senderRole"] }
    >();
    for (const msg of recentMessages) {
      if (!lastReplyMap.has(msg.ticketId)) {
        lastReplyMap.set(msg.ticketId, {
          senderName: msg.senderName,
          senderRole: msg.senderRole,
        });
      }
    }

    return {
      ...result,
      items: result.items.map((t) => {
        const last = lastReplyMap.get(t.id);
        return {
          ...t,
          lastReplyByName: last?.senderName ?? null,
          lastReplyByRole: last?.senderRole ?? null,
        };
      }),
    };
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

    // Team ka reply: operator, aur ticket uska apna nahi.
    const byTeam = actor.isOperator && ticket.userId !== actor.id;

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

      // Team ne open ticket uthaya -> in_progress.
      // Owner ne resolved ticket pe reply kiya -> reopen.
      let status = ticket.status;
      if (byTeam && ticket.status === TicketStatus.open) {
        status = TicketStatus.in_progress;
      } else if (!byTeam && ticket.status === TicketStatus.resolved) {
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

  // Only the team closes a ticket: admin, or the ticket's franchise (owner/staff).
  close: async (ticketId: string, actor: Actor): Promise<TicketOutput> => {
    const ticket = await getTicketFor(ticketId, actor);
    const inMyFranchise =
      actor.franchiseId !== undefined && ticket.franchiseId === actor.franchiseId;
    if (!actor.isAdmin && !inMyFranchise) {
      throw new ORPCError("FORBIDDEN", {
        message: "Only our support team can close a ticket",
      });
    }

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

  update: async (
    input: UpdateTicketInput,
    actor: Actor
  ): Promise<TicketOutput> => {
    const ticket = await getTicketFor(input.ticketId, actor);

    // Owner/staff sirf apne franchise ka ticket badal sakte hain (apna personal ticket nahi).
    if (actor.franchiseId !== undefined && ticket.franchiseId !== actor.franchiseId) {
      throw notFound();
    }

    if (input.franchiseId !== undefined && !actor.isAdmin) {
      throw new ORPCError("FORBIDDEN", {
        message: "Only admin can move a ticket to another franchise",
      });
    }

    const targetFranchiseId = input.franchiseId ?? ticket.franchiseId;

    if (input.assignedStaffId) {
      if (targetFranchiseId === null) {
        throw new ORPCError("BAD_REQUEST", {
          message: "This ticket has no franchise, so it cannot be assigned to staff",
        });
      }
      const member = await db.query.franchiseMembers.findFirst({
        where: {
          userId: input.assignedStaffId,
          franchiseId: targetFranchiseId,
          isActive: true,
        },
        columns: { id: true },
      });
      if (!member) {
        throw new ORPCError("BAD_REQUEST", {
          message: "That person is not an active member of this franchise",
        });
      }
    }

    const [updated] = await db
      .update(supportTickets)
      .set({
        ...(input.status === undefined ? {} : { status: input.status }),
        ...(input.priority === undefined ? {} : { priority: input.priority }),
        ...(input.assignedStaffId === undefined
          ? {}
          : { assignedStaffId: input.assignedStaffId }),
        // Franchise badalne par purana assigned staff hata do.
        ...(input.franchiseId === undefined
          ? {}
          : { franchiseId: input.franchiseId, assignedStaffId: null }),
      })
      .where(eq(supportTickets.id, input.ticketId))
      .returning();

    if (!updated) {
      throw notFound();
    }
    return updated;
  },
};