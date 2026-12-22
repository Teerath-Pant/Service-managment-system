import { db } from "@repo/db";
import {
  bookingAssignments,
  bookings,
  walletTransactions,
  partnerDocuments,
  partnerProfiles,
  supportTickets,
  users,
} from "@repo/db/schema";
import { env } from "@repo/env/server";
import { NotificationType } from "@repo/shared/enums";
import type { BookingStatus } from "@repo/shared/enums";
import { and, desc, eq, inArray, sql } from "drizzle-orm";

import { logger } from "@/lib/logger";

import { NotificationService } from "./service";

const { notify, notifyAdmins } = NotificationService;

const when = (d: Date) =>
  d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  });

async function loadBooking(bookingId: string) {
  const [booking] = await db
    .select({
      id: bookings.id,
      number: bookings.bookingNumber,
      customerId: bookings.customerId,
      scheduledAt: bookings.scheduledAt,
      serviceSubCategoryId: bookings.serviceSubCategoryId,
    })
    .from(bookings)
    .where(eq(bookings.id, bookingId))
    .limit(1);
  return booking ?? null;
}

async function loadTicket(ticketId: string) {
  const [t] = await db
    .select({
      userId: supportTickets.userId,
      subject: supportTickets.subject,
      status: supportTickets.status,
    })
    .from(supportTickets)
    .where(eq(supportTickets.id, ticketId))
    .limit(1);
  return t ?? null;
}

/** User id of the partner currently holding the booking, if any. */
async function activePartnerUserId(bookingId: string) {
  const [row] = await db
    .select({ userId: partnerProfiles.userId })
    .from(bookingAssignments)
    .innerJoin(
      partnerProfiles,
      eq(partnerProfiles.id, bookingAssignments.partnerId)
    )
    .where(
      and(
        eq(bookingAssignments.bookingId, bookingId),
        inArray(bookingAssignments.status, ["assigned", "accepted"])
      )
    )
    .orderBy(desc(bookingAssignments.assignedAt))
    .limit(1);
  return row?.userId ?? null;
}

/** "Your partner Amit" when we know the name, otherwise "Your partner". */
async function partnerLabel(bookingId: string) {
  const userId = await activePartnerUserId(bookingId);
  if (userId === null) {
    return "Your partner";
  }
  const [row] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  const name = row?.name.trim() ?? "";
  return name === "" ? "Your partner" : `Your partner ${name}`;
}

/** Wrap an event so a notification bug can never fail the API call. */
const safe =
  <A extends unknown[]>(name: string, fn: (...args: A) => Promise<void>) =>
  async (...args: A) => {
    try {
      await fn(...args);
    } catch (error) {
      logger.error(`[event:${name}] failed`, error);
    }
  };

const STATUS_TEXT: Partial<
  Record<BookingStatus, [title: string, msg: (partner: string) => string]>
> = {
  accepted: ["Partner accepted", (p) => `${p} has accepted the booking.`],
  partner_arrived: ["Partner arrived", (p) => `${p} has arrived at your address.`],
  in_progress: ["Service started", () => "Your service is now in progress."],
  completed: [
    "Service completed",
    () => "Your service is complete. Please leave a review.",
  ],
};

export const NotificationEvents = {
  bookingCreated: safe("bookingCreated", async (bookingId: string) => {
    const b = await loadBooking(bookingId);
    if (!b) {
      return;
    }
    await notify({
      userId: b.customerId,
      title: `Booking ${b.number} placed`,
      message: `We received your booking for ${when(b.scheduledAt)}. We will assign a service partner shortly and let you know here.`,
      email: true,
    });
  }),

  requestCreated: safe("requestCreated", async (bookingId: string) => {
    const b = await loadBooking(bookingId);
    if (!b) {
      return;
    }
    await notify({
      userId: b.customerId,
      title: `Request ${b.number} received`,
      message: `Visit requested for ${when(b.scheduledAt)}. Our team will assign a service partner shortly.`,
    });
    await notifyAdmins({
      title: "New service request",
      message: `Request ${b.number} for ${when(b.scheduledAt)} is waiting for a partner.`,
    });
  }),

  partnerAssigned: safe("partnerAssigned", async (bookingId: string) => {
    const b = await loadBooking(bookingId);
    const partnerUserId = await activePartnerUserId(bookingId);
    if (!b) {
      return;
    }
    if (b.serviceSubCategoryId !== null) {
      await notify({
        userId: b.customerId,
        title: "Your order is approved",
        message: `Order ${b.number} is approved. A service partner will visit on ${when(b.scheduledAt)}.`,
        email: true,
      });
      if (partnerUserId !== null) {
        await notify({
          userId: partnerUserId,
          title: "New job assigned",
          message: `Order ${b.number} on ${when(b.scheduledAt)} is assigned to you. Open My Jobs for the address and problem.`,
          email: true,
        });
      }
      return;
    }
    if (partnerUserId !== null) {
      await notify({
        userId: partnerUserId,
        title: "New job assigned",
        message: `Booking ${b.number} on ${when(b.scheduledAt)} is assigned to you. Open My Jobs for the address and details.`,
        email: true,
      });
    }
    await notify({
      userId: b.customerId,
      title: "Partner assigned",
      message: `A partner has been assigned to booking ${b.number}.`,
    });
  }),

  assignmentResponded: safe(
    "assignmentResponded",
    async (assignmentId: string, accept: boolean) => {
      const [a] = await db
        .select({ bookingId: bookingAssignments.bookingId })
        .from(bookingAssignments)
        .where(eq(bookingAssignments.id, assignmentId))
        .limit(1);
      const b = a ? await loadBooking(a.bookingId) : null;
      if (!b) {
        return;
      }
      if (accept) {
        await notify({
          userId: b.customerId,
          title: "Partner accepted",
          message: `${await partnerLabel(b.id)} accepted booking ${b.number}.`,
          email: true,
        });
      } else {
        await notify({
          userId: b.customerId,
          title: "Partner declined",
          message: `Your partner could not take booking ${b.number}. We are finding you another one and will let you know.`,
          email: true,
        });
      }
    }
  ),

  statusChanged: safe(
    "statusChanged",
    async (bookingId: string, status: BookingStatus) => {
      const text = STATUS_TEXT[status];
      const b = await loadBooking(bookingId);
      if (!text || !b) {
        return;
      }
      // With the start code on, the customer has one more thing to do: tell it to the partner.
      const codeHint =
        status === "partner_arrived" && env.START_OTP_ENABLED
          ? " Open the booking to see your start code and tell it to your partner to begin."
          : "";
      await notify({
        userId: b.customerId,
        title: `${text[0]} (${b.number})`,
        message: `${text[1](await partnerLabel(b.id))}${codeHint}`,
        email: status === "completed",
      });
    }
  ),

  cancelled: safe(
    "cancelled",
    async (bookingId: string, by: "customer" | "admin") => {
      const b = await loadBooking(bookingId);
      if (!b) {
        return;
      }
      const partnerUserId = await activePartnerUserId(bookingId);
      const [refund] = await db
        .select({ total: sql<string>`coalesce(sum(${walletTransactions.amount}), 0)` })
        .from(walletTransactions)
        .where(
          and(
            eq(walletTransactions.bookingId, bookingId),
            eq(walletTransactions.source, "refund")
          )
        );
      if (Number(refund?.total ?? 0) > 0) {
        await notify({
          userId: b.customerId,
          title: "Refund added to your wallet",
          message: `₹${Number(refund?.total).toFixed(2)} for booking ${b.number} is in your wallet. Use it on your next booking.`,
          type: NotificationType.payment,
        });
      }
      await notify({
        userId: b.customerId,
        title: `Booking ${b.number} cancelled`,
        message:
          by === "admin"
            ? "Your booking was cancelled by our team."
            : "Your booking has been cancelled.",
        email: true,
      });
      if (partnerUserId !== null) {
        await notify({
          userId: partnerUserId,
          title: `Booking ${b.number} cancelled`,
          message: "This job was cancelled. You do not need to attend.",
          email: true,
        });
      }
      if (by === "customer") {
        await notifyAdmins({
          title: "Booking cancelled by customer",
          message: `Booking ${b.number} was cancelled.`,
        });
      }
    }
  ),

  rescheduled: safe("rescheduled", async (bookingId: string) => {
    const b = await loadBooking(bookingId);
    if (!b) {
      return;
    }
    const partnerUserId = await activePartnerUserId(bookingId);
    const message = `Booking ${b.number} is now scheduled for ${when(b.scheduledAt)}.`;
    if (partnerUserId !== null) {
      await notify({
        userId: partnerUserId,
        title: "Booking rescheduled",
        message,
        email: true,
      });
    }
    await notifyAdmins({ title: "Booking rescheduled", message });
  }),

  partnerApprovalChanged: safe(
    "partnerApprovalChanged",
    async (partnerId: string, approvalStatus: string) => {
      const [p] = await db
        .select({ userId: partnerProfiles.userId })
        .from(partnerProfiles)
        .where(eq(partnerProfiles.id, partnerId))
        .limit(1);
      if (!p) {
        return;
      }
      await notify({
        userId: p.userId,
        type: NotificationType.system,
        title: `Profile ${approvalStatus}`,
        message: `Your partner profile status is now: ${approvalStatus}.`,
        email: true,
      });
    }
  ),

  documentVerified: safe(
    "documentVerified",
    async (documentId: string, verified: boolean, reason?: string) => {
      const [row] = await db
        .select({ userId: partnerProfiles.userId })
        .from(partnerDocuments)
        .innerJoin(
          partnerProfiles,
          eq(partnerProfiles.id, partnerDocuments.partnerId)
        )
        .where(eq(partnerDocuments.id, documentId))
        .limit(1);
      if (!row) {
        return;
      }
      await notify({
        userId: row.userId,
        type: NotificationType.system,
        title: verified ? "Document verified" : "Document rejected",
        message: verified
          ? "One of your KYC documents was verified."
          : `One of your KYC documents was rejected${reason === undefined ? "" : `: ${reason}`}. Please upload it again.`,
      });
    }
  ),

  assignmentExpired: safe(
    "assignmentExpired",
    async (bookingId: string, partnerId: string) => {
      const b = await loadBooking(bookingId);
      const [p] = await db
        .select({ userId: partnerProfiles.userId })
        .from(partnerProfiles)
        .where(eq(partnerProfiles.id, partnerId))
        .limit(1);
      if (!b) {
        return;
      }
      if (p) {
        await notify({
          userId: p.userId,
          title: "Assignment expired",
          message: `You did not respond to booking ${b.number} in time, so it was released.`,
        });
      }
      await notify({
        userId: b.customerId,
        title: "Partner did not respond",
        message: `Your partner did not respond to booking ${b.number} in time. Please choose another partner.`,
        email: true,
      });
    }
  ),

  ticketCreated: safe("ticketCreated", async (ticketId: string) => {
    const t = await loadTicket(ticketId);
    if (!t) {
      return;
    }
    await notifyAdmins({
      type: NotificationType.system,
      title: "New support ticket",
      message: t.subject,
    });
  }),

  ticketReplied: safe(
    "ticketReplied",
    async (ticketId: string, byAdmin: boolean) => {
      const t = await loadTicket(ticketId);
      if (!t) {
        return;
      }
      if (byAdmin) {
        await notify({
          userId: t.userId,
          type: NotificationType.system,
          title: "Support replied to your ticket",
          message: t.subject,
          email: true,
        });
      } else {
        await notifyAdmins({
          type: NotificationType.system,
          title: "Customer replied on a ticket",
          message: t.subject,
        });
      }
    }
  ),

  ticketStatusChanged: safe("ticketStatusChanged", async (ticketId: string) => {
    const t = await loadTicket(ticketId);
    if (!t) {
      return;
    }
    await notify({
      userId: t.userId,
      type: NotificationType.system,
      title: `Ticket ${t.status.replace("_", " ")}`,
      message: t.subject,
      email: t.status === "resolved",
    });
  }),
};
