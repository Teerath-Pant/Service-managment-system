// "Describe your problem" requests: a booking without packages that the admin
// hands to a partner.
import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  addresses,
  bookingImages,
  bookings,
  bookingStatusHistory,
  partnerLocations,
  partnerProfiles,
  partnerServices,
  servicePackages,
  serviceSubCategories,
  users,
} from "@repo/db/schema";
import type {
  CreateServiceRequestInput,
  RequestPartnerOutput,
} from "@repo/schemas/booking-assignment";
import type { BookingOutput } from "@repo/schemas/bookings";
import { imageUploader } from "@/utils/image-uploader";
import {
  BookingStatus,
  PartnerApprovalStatus,
  PartnerStatus,
  WalletTransactionSource,
} from "@repo/shared/enums";
import {
  isInServiceArea,
  MIN_NOTICE_HOURS,
  SERVICE_AREA,
  VISITING_CHARGE,
} from "@repo/shared/service-area";
import { and, eq, inArray, sql } from "drizzle-orm";

import { partnerDistanceToAddresses } from "@/modules/geo/distance";
import { WalletService } from "@/modules/wallet/service";

const MAX_ADVANCE_MS = 7 * 24 * 60 * 60 * 1000;

export type BookingContext = {
  serviceName: string | null;
  customerPhone: string | null;
  addressLine: string;
};

/** Service name and contact details for a set of bookings, keyed by id. */
export async function bookingContext(bookingIds: string[]) {
  if (bookingIds.length === 0) {
    return new Map<string, BookingContext>();
  }

  const rows = await db
    .select({
      id: bookings.id,
      serviceName: serviceSubCategories.name,
      addressPhone: addresses.phone,
      userPhone: users.phone,
      line1: addresses.addressLine1,
      city: addresses.city,
    })
    .from(bookings)
    .innerJoin(addresses, eq(addresses.id, bookings.addressId))
    .innerJoin(users, eq(users.id, bookings.customerId))
    .leftJoin(
      serviceSubCategories,
      eq(serviceSubCategories.id, bookings.serviceSubCategoryId)
    )
    .where(inArray(bookings.id, bookingIds));

  return new Map(
    rows.map((r) => [
      r.id,
      {
        serviceName: r.serviceName,
        customerPhone: r.addressPhone || r.userPhone,
        addressLine: `${r.line1}, ${r.city}`,
      },
    ])
  );
}

export const RequestService = {
  create: async (
    input: CreateServiceRequestInput,
    userId: string
  ): Promise<BookingOutput> => {
    const address = await db.query.addresses.findFirst({
      where: { id: input.addressId, userId, deletedAt: { isNull: true } },
    });

    if (!address) {
      throw new DatabaseError("Address not found", "NOT_FOUND", "addresses");
    }

    if (!isInServiceArea(address)) {
      throw new ORPCError("BAD_REQUEST", {
        message: `We currently serve ${SERVICE_AREA.city} only. Please choose an address in ${SERVICE_AREA.city}.`,
      });
    }

    const subCategory = await db.query.serviceSubCategories.findFirst({
      where: { id: input.subCategoryId, isActive: true },
    });

    if (!subCategory) {
      throw new DatabaseError(
        "Service not found",
        "NOT_FOUND",
        "serviceSubCategories"
      );
    }

    const wait = input.scheduledAt.getTime() - Date.now();

    if (wait < MIN_NOTICE_HOURS * 60 * 60 * 1000 || wait > MAX_ADVANCE_MS) {
      throw new ORPCError("BAD_REQUEST", {
        message: `Please choose a time at least ${MIN_NOTICE_HOURS} hours from now and within the next 7 days.`,
      });
    }

    const charge = VISITING_CHARGE.toFixed(2);

    // Upload the customer's photos first so a failed upload leaves no half-made request.
    const photoUrls = await Promise.all(
      input.images.map(
        async (image) =>
          (await imageUploader.public(image, "booking-images")).url
      )
    );

    return await db.transaction(async (tx) => {
      const [booking] = await tx
        .insert(bookings)
        .values({
          bookingNumber: `RQ-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
          customerId: userId,
          addressId: address.id,
          scheduledAt: input.scheduledAt,
          notes: input.problem,
          serviceSubCategoryId: subCategory.id,
          subtotal: charge,
          totalAmount: charge,
        })
        .returning();

      if (!booking) {
        throw new DatabaseError(
          "Failed to send request",
          "INSERT_FAILED",
          "bookings"
        );
      }

      await tx.insert(bookingStatusHistory).values({
        bookingId: booking.id,
        oldStatus: null,
        newStatus: BookingStatus.pending,
        changedBy: userId,
      });

      if (photoUrls.length > 0) {
        await tx.insert(bookingImages).values(
          photoUrls.map((imageUrl) => ({
            bookingId: booking.id,
            uploadedBy: userId,
            imageUrl,
            type: "issue" as const,
          }))
        );
      }

      // Paid from the wallet when it holds enough. (Card/UPI payment comes
      // with the payment gateway.)
      await WalletService.debit(tx, {
        userId,
        amount: charge,
        source: WalletTransactionSource.booking_payment,
        reason: `Visiting charge for request ${booking.bookingNumber}`,
        bookingId: booking.id,
      });

      return { ...booking, hasReview: false, serviceName: subCategory.name };
    });
  },

  // Approved, active partners who listed the requested service, nearest first.
  listPartners: async (bookingId: string): Promise<RequestPartnerOutput[]> => {
    const booking = await db.query.bookings.findFirst({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
    }

    const partners = await db
      .select({
        partnerId: partnerProfiles.id,
        fullName: partnerProfiles.fullName,
        phone: partnerProfiles.phone,
        onlineStatus: partnerProfiles.onlineStatus,
        averageRating: partnerProfiles.averageRating,
        completedJobs: partnerProfiles.completedJobs,
        hasLocation: sql<boolean>`${partnerLocations.partnerId} is not null`,
      })
      .from(partnerProfiles)
      .leftJoin(
        partnerLocations,
        eq(partnerLocations.partnerId, partnerProfiles.id)
      )
      .where(
        and(
          eq(partnerProfiles.approvalStatus, PartnerApprovalStatus.approved),
          eq(partnerProfiles.status, PartnerStatus.active)
        )
      );

    const offering =
      booking.serviceSubCategoryId === null
        ? []
        : await db
            .selectDistinct({ partnerId: partnerServices.partnerId })
            .from(partnerServices)
            .innerJoin(
              servicePackages,
              eq(servicePackages.id, partnerServices.packageId)
            )
            .where(
              and(
                eq(partnerServices.isActive, true),
                eq(servicePackages.subcategoryId, booking.serviceSubCategoryId)
              )
            );
    const offers = new Set(offering.map((o) => o.partnerId));

    const list = await Promise.all(
      partners
        .filter((partner) => offers.has(partner.partnerId))
        .map(async ({ hasLocation, ...partner }) => ({
        ...partner,
        offersService: offers.has(partner.partnerId),
        distanceKm: hasLocation
          ? ((
              await partnerDistanceToAddresses(partner.partnerId, [
                booking.addressId,
              ])
            ).get(booking.addressId)?.distanceKm ?? null)
          : null,
      }))
    );

    return list.toSorted(
      (a, b) =>
        Number(b.offersService) - Number(a.offersService) ||
        (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity)
    );
  },
};
