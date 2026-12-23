// "Describe your problem" requests: a booking for one sub-category that the
// admin hands to a partner. It is priced by the package the customer picked
// (no visiting charge).
import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { Decimal } from "@repo/decimal";
import {
  addresses,
  bookingImages,
  bookingItems,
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
import { franchisePriceOverrides, withFranchisePrice } from "@/lib/pricing";
import { imageUploader } from "@/utils/image-uploader";
import { BookingStatus, PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";
import { MIN_NOTICE_HOURS } from "@repo/shared/service-area";
import { and, asc, eq, inArray, sql } from "drizzle-orm";

import { resolveFranchiseForPostalCode } from "@/lib/franchise";
import { assertPackagesVisible } from "@/lib/catalog-scope";
import { assertPackagesEnabled } from "@/lib/franchise-services";
import {
  bookingDurationMinutes,
  partnersBusyDuring,
  partnersOffOn,
} from "@/lib/partner-schedule";
import { partnerDistanceToAddresses } from "@/modules/geo/distance";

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

/** Names of the packages in each booking, in the order they were added. */
export async function bookingPackageNames(bookingIds: string[]) {
  const names = new Map<string, string[]>();
  if (bookingIds.length === 0) {
    return names;
  }

  const rows = await db
    .select({ bookingId: bookingItems.bookingId, name: servicePackages.name })
    .from(bookingItems)
    .innerJoin(servicePackages, eq(bookingItems.packageId, servicePackages.id))
    .where(inArray(bookingItems.bookingId, bookingIds))
    .orderBy(asc(bookingItems.createdAt));

  for (const row of rows) {
    names.set(row.bookingId, [...(names.get(row.bookingId) ?? []), row.name]);
  }

  return names;
}

/** "AC Repair" or "AC Repair + 2 more": a short title for a booking's packages. */
export const packageTitle = (names: string[] | undefined): string | null => {
  const [first] = names ?? [];
  if (first === undefined || names === undefined) {
    return null;
  }

  return names.length === 1 ? first : `${first} + ${names.length - 1} more`;
};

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

    const franchiseId = await resolveFranchiseForPostalCode(
      db,
      address.postalCode
    );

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

    // The picked package prices the request, the same way as a cart booking
    // of it: discount price if set, GST included (not added). The partner's
    // earning on completion comes from this total. A sub-category without
    // active packages has nothing to price, so it can't be requested.
    const pkg = await db.query.servicePackages.findFirst({
      where: {
        id: input.packageId,
        subcategoryId: subCategory.id,
        isActive: true,
      },
    });

    if (!pkg) {
      throw new DatabaseError(
        "Package not found for this service",
        "NOT_FOUND",
        "servicePackages"
      );
    }

    // Only a global service or one of the franchise that covers this address,
    // and not one that franchise switched off in its area.
    await assertPackagesVisible(db, franchiseId, [pkg.id]);
    await assertPackagesEnabled(db, franchiseId, [pkg.id]);

    // The franchise's own price (if it set one) replaces the global price.
    const priced = withFranchisePrice(
      pkg,
      (await franchisePriceOverrides(db, franchiseId, [pkg.id])).get(pkg.id)
    );
    const unitPrice = new Decimal(priced.discountPrice ?? priced.basePrice);
    const taxRate = new Decimal(pkg.taxPercentage);
    // GST inside the price
    const taxAmount = unitPrice.times(taxRate).dividedBy(taxRate.plus(100));
    const totalAmount = unitPrice;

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
          franchiseId,
          scheduledAt: input.scheduledAt,
          notes: input.problem,
          serviceSubCategoryId: subCategory.id,
          subtotal: unitPrice.toFixed(2),
          taxAmount: taxAmount.toFixed(2),
          totalAmount: totalAmount.toFixed(2),
        })
        .returning();

      if (!booking) {
        throw new DatabaseError(
          "Failed to send request",
          "INSERT_FAILED",
          "bookings"
        );
      }

      await tx.insert(bookingItems).values({
        bookingId: booking.id,
        packageId: pkg.id,
        quantity: 1,
        unitPrice: unitPrice.toFixed(2),
        totalPrice: unitPrice.toFixed(2),
      });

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

      return { ...booking, hasReview: false, serviceName: subCategory.name };
    });
  },

  // Approved, active partners who listed the requested service, nearest first.
  // When the request has a picked package, only partners offering that
  // package (assigning checks the same).
  listPartners: async (
    bookingId: string,
    franchiseId?: string
  ): Promise<RequestPartnerOutput[]> => {
    const booking = await db.query.bookings.findFirst({
      where: { id: bookingId },
    });

    if (
      !booking ||
      (franchiseId !== undefined && booking.franchiseId !== franchiseId)
    ) {
      throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
    }

    const items = await db.query.bookingItems.findMany({
      where: { bookingId: booking.id },
      columns: { packageId: true },
    });
    const packageIds = [...new Set(items.map((item) => item.packageId))];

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
          eq(partnerProfiles.status, PartnerStatus.active),
          eq(partnerProfiles.franchiseId, booking.franchiseId)
        )
      );

    let offering: { partnerId: string }[] = [];
    if (packageIds.length > 0) {
      // Partners with every picked package active.
      offering = await db
        .select({ partnerId: partnerServices.partnerId })
        .from(partnerServices)
        .where(
          and(
            eq(partnerServices.isActive, true),
            inArray(partnerServices.packageId, packageIds)
          )
        )
        .groupBy(partnerServices.partnerId)
        .having(
          sql`count(distinct ${partnerServices.packageId}) = ${packageIds.length}`
        );
    } else if (booking.serviceSubCategoryId !== null) {
      offering = await db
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
    }
    const offers = new Set(offering.map((o) => o.partnerId));

    // A partner who marked the booking's weekday as a day off is not shown, to admin,
    // staff or franchise alike (`assign` refuses them too).
    const off = await partnersOffOn(
      db,
      partners.map((partner) => partner.partnerId),
      booking.scheduledAt
    );

    // Nor one who already has another job overlapping this booking's time.
    const busy = await partnersBusyDuring(
      db,
      partners.map((partner) => partner.partnerId),
      booking.id,
      booking.scheduledAt,
      await bookingDurationMinutes(db, booking.id)
    );

    const list = await Promise.all(
      partners
        .filter(
          (partner) =>
            offers.has(partner.partnerId) &&
            !off.has(partner.partnerId) &&
            !busy.has(partner.partnerId)
        )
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
