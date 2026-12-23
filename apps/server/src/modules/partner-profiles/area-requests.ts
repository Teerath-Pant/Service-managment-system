import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import {
  bookingAssignments,
  bookings,
  franchises,
  partnerAreaRequests,
  partnerProfiles,
  partnerServices,
  servicePackages,
} from "@repo/db/schema";
import type { PartnerAreaRequestOutput } from "@repo/schemas/partner-area-request";
import {
  BookingAssignmentStatus,
  BookingStatus,
  NotificationType,
  PartnerAreaRequestStatus,
} from "@repo/shared/enums";
import { aliasedTable, and, desc, eq, inArray, sql } from "drizzle-orm";

import { resolveFranchiseForPostalCode } from "@/lib/franchise";
import { logger } from "@/lib/logger";
import { NotificationService } from "@/modules/notifications/service";
import { paginate } from "@/utils/pagination";

const fromFranchise = aliasedTable(franchises, "from_franchise");
const toFranchise = aliasedTable(franchises, "to_franchise");

const selectRequests = () =>
  db
    .select({
      id: partnerAreaRequests.id,
      partnerId: partnerAreaRequests.partnerId,
      partnerName: partnerProfiles.fullName,
      partnerPhone: partnerProfiles.phone,
      fromPostalCode: partnerAreaRequests.fromPostalCode,
      fromFranchiseName: fromFranchise.name,
      toPostalCode: partnerAreaRequests.toPostalCode,
      toFranchiseName: toFranchise.name,
      status: partnerAreaRequests.status,
      rejectionReason: partnerAreaRequests.rejectionReason,
      reviewedAt: partnerAreaRequests.reviewedAt,
      createdAt: partnerAreaRequests.createdAt,
    })
    .from(partnerAreaRequests)
    .innerJoin(
      partnerProfiles,
      eq(partnerProfiles.id, partnerAreaRequests.partnerId)
    )
    .leftJoin(
      fromFranchise,
      eq(fromFranchise.id, partnerAreaRequests.fromFranchiseId)
    )
    .leftJoin(
      toFranchise,
      eq(toFranchise.id, partnerAreaRequests.toFranchiseId)
    );

const loadRequest = async (id: string): Promise<PartnerAreaRequestOutput> => {
  const [row] = await selectRequests()
    .where(eq(partnerAreaRequests.id, id))
    .limit(1);
  if (!row) {
    throw new ORPCError("NOT_FOUND", { message: "Request not found" });
  }
  return row;
};

const partnerOf = async (userId: string) => {
  const [partner] = await db
    .select({
      id: partnerProfiles.id,
      userId: partnerProfiles.userId,
      fullName: partnerProfiles.fullName,
      franchiseId: partnerProfiles.franchiseId,
      postalCode: partnerProfiles.postalCode,
    })
    .from(partnerProfiles)
    .where(eq(partnerProfiles.userId, userId))
    .limit(1);
  if (!partner) {
    throw new ORPCError("NOT_FOUND", { message: "Partner profile not found" });
  }
  return partner;
};

const safeNotify = async (fn: () => Promise<unknown>) => {
  try {
    await fn();
  } catch (error) {
    logger.error("[area-request] notification failed", error);
  }
};

export const PartnerAreaRequestService = {
  getMy: async (userId: string): Promise<PartnerAreaRequestOutput | null> => {
    const partner = await partnerOf(userId);
    const [row] = await selectRequests()
      .where(eq(partnerAreaRequests.partnerId, partner.id))
      .orderBy(desc(partnerAreaRequests.createdAt))
      .limit(1);
    return row ?? null;
  },

  request: async (
    postalCode: string,
    userId: string
  ): Promise<PartnerAreaRequestOutput> => {
    const partner = await partnerOf(userId);

    if (partner.postalCode === postalCode) {
      throw new ORPCError("BAD_REQUEST", {
        message: "You already work in this pincode.",
      });
    }

    // Throws when no active franchise serves the pincode.
    const toFranchiseId = await resolveFranchiseForPostalCode(db, postalCode);

    const [open] = await db
      .select({ id: partnerAreaRequests.id })
      .from(partnerAreaRequests)
      .where(
        and(
          eq(partnerAreaRequests.partnerId, partner.id),
          eq(partnerAreaRequests.status, PartnerAreaRequestStatus.pending)
        )
      )
      .limit(1);
    if (open) {
      throw new ORPCError("CONFLICT", {
        message:
          "You already have an area change waiting for admin approval. Cancel it first to ask for another.",
      });
    }

    const [created] = await db
      .insert(partnerAreaRequests)
      .values({
        partnerId: partner.id,
        fromPostalCode: partner.postalCode,
        fromFranchiseId: partner.franchiseId,
        toPostalCode: postalCode,
        toFranchiseId,
      })
      .returning({ id: partnerAreaRequests.id });
    if (!created) {
      throw new ORPCError("INTERNAL_SERVER_ERROR", {
        message: "Could not create the request",
      });
    }

    void safeNotify(
      async () =>
        await NotificationService.notifyAdmins({
          type: NotificationType.system,
          title: "Partner area change request",
          message: `${partner.fullName} wants to move to pincode ${postalCode}.`,
        })
    );

    return await loadRequest(created.id);
  },

  cancel: async (userId: string): Promise<{ ok: true }> => {
    const partner = await partnerOf(userId);
    const cancelled = await db
      .update(partnerAreaRequests)
      .set({ status: PartnerAreaRequestStatus.cancelled })
      .where(
        and(
          eq(partnerAreaRequests.partnerId, partner.id),
          eq(partnerAreaRequests.status, PartnerAreaRequestStatus.pending)
        )
      )
      .returning({ id: partnerAreaRequests.id });
    if (cancelled.length === 0) {
      throw new ORPCError("NOT_FOUND", {
        message: "There is no pending request to cancel.",
      });
    }
    return { ok: true };
  },

  list: async (input: {
    page: number;
    pageSize: number;
    status?: PartnerAreaRequestStatus;
  }) => {
    const where =
      input.status === undefined
        ? undefined
        : eq(partnerAreaRequests.status, input.status);
    return await paginate({
      query: selectRequests()
        .where(where)
        .orderBy(desc(partnerAreaRequests.createdAt)),
      countQuery: db
        .select({ value: sql<number>`count(*)::int` })
        .from(partnerAreaRequests)
        .where(where),
      page: input.page,
      pageSize: input.pageSize,
    });
  },

  review: async (
    input:
      | { id: string; approve: true }
      | { id: string; approve: false; reason: string },
    adminUserId: string
  ): Promise<PartnerAreaRequestOutput> => {
    await db.transaction(async (tx) => {
      // Lock the request so two admins cannot decide it at once.
      const [request] = await tx
        .select()
        .from(partnerAreaRequests)
        .where(eq(partnerAreaRequests.id, input.id))
        .for("update")
        .limit(1);
      if (!request) {
        throw new ORPCError("NOT_FOUND", { message: "Request not found" });
      }
      if (request.status !== PartnerAreaRequestStatus.pending) {
        throw new ORPCError("BAD_REQUEST", {
          message: `This request is already ${request.status}.`,
        });
      }

      const reviewed = {
        reviewedBy: adminUserId,
        reviewedAt: new Date(),
      };

      if (!input.approve) {
        await tx
          .update(partnerAreaRequests)
          .set({
            ...reviewed,
            status: PartnerAreaRequestStatus.rejected,
            rejectionReason: input.reason,
          })
          .where(eq(partnerAreaRequests.id, request.id));
        return;
      }

      const [partner] = await tx
        .select({
          id: partnerProfiles.id,
          franchiseId: partnerProfiles.franchiseId,
        })
        .from(partnerProfiles)
        .where(eq(partnerProfiles.id, request.partnerId))
        .for("update")
        .limit(1);
      if (!partner) {
        throw new ORPCError("NOT_FOUND", { message: "Partner not found" });
      }

      // The pincode may have changed hands since the request was made.
      const toFranchiseId = await resolveFranchiseForPostalCode(
        tx,
        request.toPostalCode
      );
      const movesFranchise = toFranchiseId !== partner.franchiseId;

      if (movesFranchise) {
        // A partner cannot walk away from jobs the old franchise gave them.
        const [busy] = await tx
          .select({ id: bookingAssignments.id })
          .from(bookingAssignments)
          .innerJoin(bookings, eq(bookings.id, bookingAssignments.bookingId))
          .where(
            and(
              eq(bookingAssignments.partnerId, partner.id),
              inArray(bookingAssignments.status, [
                BookingAssignmentStatus.assigned,
                BookingAssignmentStatus.accepted,
              ]),
              inArray(bookings.status, [
                BookingStatus.assigned,
                BookingStatus.accepted,
                BookingStatus.partner_arrived,
                BookingStatus.in_progress,
              ])
            )
          )
          .limit(1);
        if (busy) {
          throw new ORPCError("BAD_REQUEST", {
            message:
              "This partner still has an open booking with the current franchise. Approve after it is finished or reassigned.",
          });
        }

        // Services that belong to the old franchise's own catalog no longer apply.
        const oldOwn = tx
          .select({ id: servicePackages.id })
          .from(servicePackages)
          .where(eq(servicePackages.franchiseId, partner.franchiseId));
        await tx
          .delete(partnerServices)
          .where(
            and(
              eq(partnerServices.partnerId, partner.id),
              inArray(partnerServices.packageId, oldOwn)
            )
          );
      }

      await tx
        .update(partnerProfiles)
        .set({
          franchiseId: toFranchiseId,
          postalCode: request.toPostalCode,
          // Start fresh in the new area: the partner goes online again on purpose.
          ...(movesFranchise ? { onlineStatus: false } : {}),
        })
        .where(eq(partnerProfiles.id, partner.id));

      await tx
        .update(partnerAreaRequests)
        .set({
          ...reviewed,
          status: PartnerAreaRequestStatus.approved,
          toFranchiseId,
        })
        .where(eq(partnerAreaRequests.id, request.id));
    });

    const result = await loadRequest(input.id);

    void safeNotify(async () => {
      const [partner] = await db
        .select({ userId: partnerProfiles.userId })
        .from(partnerProfiles)
        .where(eq(partnerProfiles.id, result.partnerId))
        .limit(1);
      if (!partner) {
        return;
      }
      await NotificationService.notify({
        userId: partner.userId,
        type: NotificationType.system,
        title: input.approve
          ? "Area change approved"
          : "Area change not approved",
        message: input.approve
          ? `You now work in pincode ${result.toPostalCode}.`
          : `Your request for pincode ${result.toPostalCode} was not approved: ${result.rejectionReason ?? ""}`,
        email: true,
      });
    });

    return result;
  },
};
