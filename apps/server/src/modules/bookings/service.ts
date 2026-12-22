import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import type { DbClient } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import type { packageAddons } from "@repo/db/schema";
import {
  addresses,
  bookingAddons,
  bookingAssignments,
  bookingCancellations,
  bookingImages,
  bookingItems,
  bookingReschedules,
  bookings,
  bookingStatusHistory,
  cartItems,
  coupons,
  couponUsages,
  partnerEarnings,
  partnerLocations,
  partnerProfiles,
  partnerServices,
  payments,
  refunds,
  reviews,
  servicePackages,
  serviceSubCategories,
  users,
  walletTransactions,
} from "@repo/db/schema";
import { Decimal } from "@repo/decimal";
import {
  ARRIVAL_LEAD_HOURS,
  ARRIVAL_RADIUS_METERS,
  MIN_NOTICE_HOURS,
} from "@repo/shared/service-area";
import type {
  AssignedPartnerLocationOutput,
  AvailablePartnerOutput,
  BookingAssignmentOutput,
  AssignPartnerInput,
  RespondToAssignmentInput,
  PartnerAssignmentItemOutput,
} from "@repo/schemas/booking-assignment";
import type {
  BookingCancellationOutput,
  CancelBookingInput,
} from "@repo/schemas/booking-cancellation";
import type {
  UploadBookingImageInput,
  BookingImageOutput,
} from "@repo/schemas/booking-image";
import type {
  RescheduleBookingParsed,
  BookingRescheduleOutput,
} from "@repo/schemas/booking-reschedule";
import type { BookingStatusHistoryOutput } from "@repo/schemas/booking-status-history";
import type {
  AdminBookingOutput,
  BookingOutput,
  CreateBookingParsed,
  UpdateBookingStatusParsed,
  SubmitJobReportParsed,
  BookByCartParsed,
  PartnerBookingOutput,
  CustomerBookingDetailOutput,
} from "@repo/schemas/bookings";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import {
  BookingAssignmentStatus,
  BookingStatus,
  PartnerApprovalStatus,
  PartnerStatus,
  Role,
} from "@repo/shared/enums";
import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  gte,
  ilike,
  inArray,
  lt,
  notInArray,
  or,
  sql,
} from "drizzle-orm";
import type { SQL } from "drizzle-orm";

import { recordEarning, reverseEarning } from "@/lib/earnings";
import { assertPackagesVisible } from "@/lib/catalog-scope";
import { logger } from "@/lib/logger";
import { storage } from "@/lib/storage";
import { assertPackagesEnabled } from "@/lib/franchise-services";
import {
  bookingDurationMinutes,
  dayLabel,
  partnersBusyDuring,
  partnersOffOn,
  weekdayInIndia,
} from "@/lib/partner-schedule";
import { franchisePriceOverrides, withFranchisePrice } from "@/lib/pricing";
import { resolveFranchiseForPostalCode } from "@/lib/franchise";
import { metersBetween, partnerDistanceToAddresses } from "@/modules/geo/distance";
import { WalletService } from "@/modules/wallet/service";
import { imageUploader } from "@/utils/image-uploader";

import { bookingContext, bookingPackageNames, packageTitle } from "./requests";
import { StartOtpService } from "./start-otp";
import type { IssuedStartCode } from "./start-otp";

const MAX_BEFORE_PHOTOS = 10;

function generateBookingNumber(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `BK-${ts}-${rnd}`;
}

function dayBounds(isoDate: string) {
  const start = new Date(`${isoDate}T00:00:00.000+05:30`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { start, end };
}

async function createBookingInternal(
  tx: DbClient,
  input: CreateBookingParsed,
  userId: string
): Promise<BookingOutput> {
  // A minute of slack covers clock drift between the phone and the server.
  if (
    input.scheduledAt.getTime() <
    Date.now() + MIN_NOTICE_HOURS * 60 * 60 * 1000 - 60_000
  ) {
    throw new ORPCError("BAD_REQUEST", {
      message: `Please choose a time at least ${MIN_NOTICE_HOURS} ${MIN_NOTICE_HOURS === 1 ? "hour" : "hours"} from now.`,
    });
  }

  const address = await tx.query.addresses.findFirst({
    where: { id: input.addressId, userId, deletedAt: { isNull: true } },
  });

  if (!address) {
    throw new DatabaseError(
      "Address not found or does not belong to you",
      "NOT_FOUND",
      "addresses"
    );
  }

  const franchiseId = await resolveFranchiseForPostalCode(
    tx,
    address.postalCode
  );

  const packageIds = input.items.map((item) => item.packageId);

  const packages = await tx.query.servicePackages.findMany({
    where: {
      id: { in: packageIds },
      isActive: true,
    },
  });

  if (packages.length !== packageIds.length) {
    throw new DatabaseError(
      "One or more packages are invalid or inactive",
      "NOT_FOUND",
      "servicePackages"
    );
  }

  // Only global services and the ones of the franchise that covers this address,
  // and not one that franchise switched off in its area.
  await assertPackagesVisible(tx, franchiseId, packageIds);
  await assertPackagesEnabled(tx, franchiseId, packageIds);

  // The franchise's own price (if it set one) replaces the global price.
  const overrides = await franchisePriceOverrides(tx, franchiseId, packageIds);
  const packageMap = new Map(
    packages.map((p) => [p.id, withFranchisePrice(p, overrides.get(p.id))])
  );

  const allAddonIds = input.items.flatMap((item) => item.addonIds ?? []);
  const addonMap = new Map<string, typeof packageAddons.$inferSelect>();

  if (allAddonIds.length > 0) {
    const fetchedAddons = await tx.query.packageAddons.findMany({
      where: {
        id: { in: allAddonIds },
        isActive: true,
      },
    });

    for (const addon of fetchedAddons) {
      addonMap.set(addon.id, addon);
    }

    if (fetchedAddons.length !== allAddonIds.length) {
      throw new DatabaseError(
        "One or more addons are invalid or inactive",
        "NOT_FOUND",
        "packageAddons"
      );
    }
  }

  // Each item's line total = (effectiveUnitPrice × quantity) + sum(addon prices)
  // We also collect per-item breakdown for later inserts.
  type ItemCalc = {
    packageId: string;
    quantity: number;
    unitPrice: Decimal;
    itemTotal: Decimal;
    addonIds: string[];
  };

  let subtotal = new Decimal(0);
  // Prices include GST: the GST inside a line is line × rate / (100 + rate).
  let includedTax = new Decimal(0);

  const itemCalcs: ItemCalc[] = [];

  for (const item of input.items) {
    const pkg = packageMap.get(item.packageId);

    if (!pkg) {
      // Already checked above, but keeps TS happy
      throw new DatabaseError(
        "Package not found",
        "NOT_FOUND",
        "servicePackages"
      );
    }

    // Use discountPrice if available, otherwise basePrice
    const unitPrice = new Decimal(pkg.discountPrice ?? pkg.basePrice);

    let itemTotal = unitPrice.times(item.quantity);

    // Add addon prices
    for (const addonId of item.addonIds ?? []) {
      const addon = addonMap.get(addonId);
      if (addon) {
        itemTotal = itemTotal.plus(new Decimal(addon.price));
      }
    }

    // GST inside this line, at its package's rate
    const taxRate = new Decimal(pkg.taxPercentage);
    includedTax = includedTax.plus(
      itemTotal.times(taxRate).dividedBy(taxRate.plus(100))
    );

    subtotal = subtotal.plus(itemTotal);

    itemCalcs.push({
      packageId: item.packageId,
      quantity: item.quantity,
      unitPrice,
      itemTotal,
      addonIds: item.addonIds ?? [],
    });
  }

  let discountAmount = new Decimal(0);
  let resolvedCouponId: string | null = null;

  if (input.couponCode !== undefined) {
    const now = new Date();

    const coupon = await tx.query.coupons.findFirst({
      where: {
        code: input.couponCode,
        isActive: true,
      },
    });

    if (!coupon) {
      throw new DatabaseError(
        "Coupon code is invalid or inactive",
        "NOT_FOUND",
        "coupons"
      );
    }

    // A franchise's coupon works only on bookings of that franchise.
    if (coupon.franchiseId !== null && coupon.franchiseId !== franchiseId) {
      throw new DatabaseError(
        "Coupon is not valid in your area",
        "NOT_FOUND",
        "coupons"
      );
    }

    if (coupon.startsAt > now || coupon.expiresAt < now) {
      throw new DatabaseError(
        "Coupon is not currently valid",
        "NOT_FOUND",
        "coupons"
      );
    }

    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      throw new DatabaseError(
        "Coupon usage limit has been reached",
        "NOT_FOUND",
        "coupons"
      );
    }

    const minOrder = new Decimal(coupon.minimumOrder);
    if (subtotal.lessThan(minOrder)) {
      throw new DatabaseError(
        `Minimum order amount for this coupon is ${minOrder.toFixed(2)}`,
        "NOT_FOUND",
        "coupons"
      );
    }

    if (coupon.discountType === "fixed") {
      discountAmount = Decimal.min(new Decimal(coupon.discountValue), subtotal);
    } else {
      // percentage
      const raw = subtotal.times(
        new Decimal(coupon.discountValue).dividedBy(100)
      );

      discountAmount =
        coupon.maxDiscount === null
          ? raw
          : Decimal.min(raw, new Decimal(coupon.maxDiscount));
    }

    resolvedCouponId = coupon.id;
  }

  // GST is inside the prices, so it is not added on top. A coupon lowers what
  // is paid, and the GST inside it in proportion.
  const totalAmount = subtotal.minus(discountAmount);
  const taxAmount = subtotal.isZero()
    ? new Decimal(0)
    : includedTax.times(totalAmount).dividedBy(subtotal);

  const bookingNumber = generateBookingNumber();

  const [booking] = await tx
    .insert(bookings)
    .values({
      bookingNumber,
      customerId: userId,
      addressId: input.addressId,
      franchiseId,
      scheduledAt: input.scheduledAt,
      notes: input.notes ?? null,
      couponId: resolvedCouponId,
      subtotal: subtotal.toFixed(2),
      discountAmount: discountAmount.toFixed(2),
      taxAmount: taxAmount.toFixed(2),
      totalAmount: totalAmount.toFixed(2),
    })
    .returning();

  if (!booking) {
    throw new DatabaseError(
      "Failed to create booking",
      "INSERT_FAILED",
      "bookings"
    );
  }

  for (const calc of itemCalcs) {
    // oxlint-disable-next-line no-await-in-loop
    const [bookingItem] = await tx
      .insert(bookingItems)
      .values({
        bookingId: booking.id,
        packageId: calc.packageId,
        quantity: calc.quantity,
        unitPrice: calc.unitPrice.toFixed(2),
        totalPrice: calc.itemTotal.toFixed(2),
      })
      .returning();

    if (!bookingItem) {
      throw new DatabaseError(
        "Failed to create booking item",
        "INSERT_FAILED",
        "bookingItems"
      );
    }

    if (calc.addonIds.length > 0) {
      // oxlint-disable-next-line no-await-in-loop
      await tx.insert(bookingAddons).values(
        calc.addonIds.map((addonId) => {
          const addon = addonMap.get(addonId);
          return {
            bookingItemId: bookingItem.id,
            addonId,
            price: new Decimal(addon?.price ?? "0").toFixed(2),
          };
        })
      );
    }
  }

  await tx.insert(bookingStatusHistory).values({
    bookingId: booking.id,
    oldStatus: null,
    newStatus: "pending",
    changedBy: userId,
  });

  if (resolvedCouponId !== null) {
    await tx.insert(couponUsages).values({
      couponId: resolvedCouponId,
      customerId: userId,
      bookingId: booking.id,
      usedAt: new Date(),
    });

    await tx
      .update(coupons)
      .set({ usedCount: sql`${coupons.usedCount} + 1` })
      .where(eq(coupons.id, resolvedCouponId));
  }

  return {
    ...booking,
    hasReview: false,
  };
}

export const BookingService = {
  create: async (
    input: CreateBookingParsed,
    userId: string
  ): Promise<BookingOutput> =>
    await db.transaction(
      async (tx) => await createBookingInternal(tx, input, userId)
    ),

  bookByCart: async (
    input: BookByCartParsed,
    userId: string
  ): Promise<BookingOutput> =>
    await db.transaction(async (tx) => {
      const cart = await tx.query.carts.findFirst({
        where: {
          id: input.cartId,
          userId,
        },
        with: {
          items: {
            with: {
              addons: true,
            },
          },
        },
      });

      if (!cart) {
        throw new DatabaseError(
          "Cart not found or does not belong to you",
          "NOT_FOUND",
          "carts"
        );
      }

      if (cart.items.length === 0) {
        throw new DatabaseError(
          "Cannot book with an empty cart",
          "NOT_FOUND",
          "carts"
        );
      }

      const bookingItemsInput = cart.items.map((item) => ({
        packageId: item.packageId,
        quantity: item.quantity,
        addonIds: item.addons.map((a) => a.addonId),
      }));

      const booking = await createBookingInternal(
        tx,
        {
          addressId: input.addressId,
          scheduledAt: input.scheduledAt,
          notes: input.notes ?? undefined,
          couponCode: input.couponCode ?? undefined,
          items: bookingItemsInput,
        },
        userId
      );

      // Clear the cart items (addons will cascade delete)
      await tx.delete(cartItems).where(eq(cartItems.cartId, cart.id));

      return booking;
    }),

  cancel: async (
    input: CancelBookingInput,
    userId: string
  ): Promise<BookingCancellationOutput> =>
    await db.transaction(async (tx) => {
      const booking = await tx.query.bookings.findFirst({
        where: { id: input.bookingId, customerId: userId },
      });

      if (!booking) {
        throw new DatabaseError(
          "Booking not found or does not belong to you",
          "NOT_FOUND",
          "bookings"
        );
      }

      // A customer can cancel only while no partner is assigned. From
      // `assigned` on, only staff can cancel (adminCancel). A booking returns to
      // `pending` if the partner rejects it, lets it expire or is removed, and
      // the customer can cancel again then.
      if (booking.status !== BookingStatus.pending) {
        throw new DatabaseError(
          `Booking cannot be cancelled in its current status: ${booking.status}`,
          "NOT_FOUND",
          "bookings"
        );
      }

      await tx
        .update(bookings)
        .set({ status: BookingStatus.cancelled, cancelReason: input.reason })
        .where(eq(bookings.id, booking.id));

      await tx.insert(bookingStatusHistory).values({
        bookingId: booking.id,
        oldStatus: booking.status,
        newStatus: BookingStatus.cancelled,
        changedBy: userId,
      });

      const [cancellation] = await tx
        .insert(bookingCancellations)
        .values({
          bookingId: booking.id,
          cancelledBy: userId,
          reason: input.reason,
          refundAmount: null,
          cancelledAt: new Date(),
        })
        .returning();

      if (!cancellation) {
        throw new DatabaseError(
          "Failed to record cancellation",
          "INSERT_FAILED",
          "bookingCancellations"
        );
      }

      if (booking.couponId !== null) {
        await tx
          .update(coupons)
          .set({ usedCount: sql`${coupons.usedCount} - 1` })
          .where(
            and(eq(coupons.id, booking.couponId), sql`${coupons.usedCount} > 0`)
          );
      }

      // The customer can only cancel before a partner is assigned, so money
      // paid from the wallet always comes back.
      await WalletService.refundBooking(
        tx,
        booking,
        `Booking ${booking.bookingNumber} cancelled by you before a partner was assigned`,
        userId
      );

      return cancellation;
    }),

  adminCancel: async (
    input: CancelBookingInput,
    adminUserId: string,
    franchiseId?: string
  ): Promise<BookingCancellationOutput> =>
    await db.transaction(async (tx) => {
      const booking = await tx.query.bookings.findFirst({
        where: { id: input.bookingId },
      });

      if (
        !booking ||
        (franchiseId !== undefined && booking.franchiseId !== franchiseId)
      ) {
        throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
      }

      const terminalStatuses = [
        BookingStatus.cancelled,
        BookingStatus.refunded,
      ] as const;
      if (
        terminalStatuses.includes(
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          booking.status as (typeof terminalStatuses)[number]
        )
      ) {
        throw new ORPCError("BAD_REQUEST", {
          message: `Booking is already in a terminal status: ${booking.status}`,
        });
      }

      // Validate refundAmount does not exceed what the customer actually paid
      if (input.refundAmount !== undefined) {
        const refund = new Decimal(input.refundAmount);
        const total = new Decimal(booking.totalAmount);

        if (refund.greaterThan(total)) {
          throw new ORPCError("BAD_REQUEST", {
            message: "Refund amount cannot exceed the booking total",
          });
        }
      }

      // Update booking status → cancelled
      await tx
        .update(bookings)
        .set({ status: BookingStatus.cancelled, cancelReason: input.reason })
        .where(eq(bookings.id, booking.id));

      // Record status history
      await tx.insert(bookingStatusHistory).values({
        bookingId: booking.id,
        oldStatus: booking.status,
        newStatus: BookingStatus.cancelled,
        changedBy: adminUserId,
      });

      // Insert cancellation record (admin can set a refund amount)
      const [cancellation] = await tx
        .insert(bookingCancellations)
        .values({
          bookingId: booking.id,
          cancelledBy: adminUserId,
          reason: input.reason,
          refundAmount: input.refundAmount?.toString() ?? null,
          cancelledAt: new Date(),
        })
        .returning();

      if (!cancellation) {
        throw new DatabaseError(
          "Failed to record cancellation",
          "INSERT_FAILED",
          "bookingCancellations"
        );
      }

      // Roll back coupon usage if one was applied
      if (booking.couponId !== null) {
        await tx
          .update(coupons)
          .set({ usedCount: sql`${coupons.usedCount} - 1` })
          .where(
            and(eq(coupons.id, booking.couponId), sql`${coupons.usedCount} > 0`)
          );
      }

      // A completed job that gets cancelled: the partner / franchise share is
      // cancelled (inside the hold) or clawed back from their next earnings.
      await reverseEarning(tx, booking.id);

      // Cancelled by our team: whatever was paid from the wallet goes back.
      await WalletService.refundBooking(
        tx,
        booking,
        `Booking ${booking.bookingNumber} cancelled by our team: ${input.reason}`,
        adminUserId
      );

      return cancellation;
    }),

  reschedule: async (
    input: RescheduleBookingParsed,
    userId: string
  ): Promise<BookingRescheduleOutput> =>
    await db.transaction(async (tx) => {
      const booking = await tx.query.bookings.findFirst({
        where: { id: input.bookingId, customerId: userId },
      });

      if (!booking) {
        throw new DatabaseError(
          "Booking not found or does not belong to you",
          "NOT_FOUND",
          "bookings"
        );
      }

      const reschedulableStatuses = [
        BookingStatus.pending,
        BookingStatus.assigned,
      ] as const;
      if (
        !reschedulableStatuses.includes(
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          booking.status as (typeof reschedulableStatuses)[number]
        )
      ) {
        throw new ORPCError("BAD_REQUEST", {
          message: `Booking cannot be rescheduled in its current status: ${booking.status}`,
        });
      }

      if (booking.scheduledAt.getTime() === input.newSlot.getTime()) {
        throw new ORPCError("BAD_REQUEST", {
          message: "New slot must be different from the current scheduled time",
        });
      }

      const [reschedule] = await tx
        .insert(bookingReschedules)
        .values({
          bookingId: booking.id,
          oldSlot: booking.scheduledAt,
          newSlot: input.newSlot,
          rescheduledBy: userId,
          reason: input.reason ?? null,
        })
        .returning();

      if (!reschedule) {
        throw new DatabaseError(
          "Failed to record reschedule",
          "INSERT_FAILED",
          "bookingReschedules"
        );
      }

      await tx
        .update(bookings)
        .set({ scheduledAt: input.newSlot })
        .where(eq(bookings.id, booking.id));

      return reschedule;
    }),

  // actorUserId: admin/franchise/staff or, with ownerOnly, the customer who owns it.
  assign: async (
    input: AssignPartnerInput,
    actorUserId: string,
    ownerOnly = false,
    franchiseId?: string
  ): Promise<BookingAssignmentOutput> =>
    await db.transaction(async (tx) => {
      const booking = await tx.query.bookings.findFirst({
        where: { id: input.bookingId },
      });

      if (
        !booking ||
        (ownerOnly && booking.customerId !== actorUserId) ||
        (franchiseId !== undefined && booking.franchiseId !== franchiseId)
      ) {
        throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
      }

      if (ownerOnly) {
        const [declined] = await tx
          .select({ id: bookingAssignments.id })
          .from(bookingAssignments)
          .where(
            and(
              eq(bookingAssignments.bookingId, booking.id),
              eq(bookingAssignments.partnerId, input.partnerId),
              inArray(bookingAssignments.status, ["rejected", "expired"])
            )
          )
          .limit(1);

        if (declined) {
          throw new ORPCError("BAD_REQUEST", {
            message: "This partner already declined or did not respond",
          });
        }
      }

      if (booking.status !== BookingStatus.pending) {
        throw new ORPCError("BAD_REQUEST", {
          message: `Booking must be in 'pending' status to assign a partner, current status: ${booking.status}`,
        });
      }

      const partner = await tx.query.partnerProfiles.findFirst({
        where: { id: input.partnerId },
      });

      if (
        !partner ||
        (franchiseId !== undefined && partner.franchiseId !== franchiseId)
      ) {
        throw new DatabaseError(
          "Partner not found",
          "NOT_FOUND",
          "partnerProfiles"
        );
      }

      // A partner works only in their own franchise's area, whoever assigns them (admin too).
      if (partner.franchiseId !== booking.franchiseId) {
        throw new ORPCError("BAD_REQUEST", {
          message:
            "This partner works for another franchise and cannot be assigned to this booking",
        });
      }

      if (partner.approvalStatus !== PartnerApprovalStatus.approved) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Partner is not approved and cannot be assigned to bookings",
        });
      }

      if (partner.status !== PartnerStatus.active) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Partner is not active and cannot be assigned to bookings",
        });
      }

      // The partner marked this weekday as a day off on their Time Schedule page.
      const offPartners = await partnersOffOn(tx, [partner.id], booking.scheduledAt);
      if (offPartners.has(partner.id)) {
        throw new ORPCError("BAD_REQUEST", {
          message: `This partner is off on ${dayLabel(weekdayInIndia(booking.scheduledAt))}s, so they cannot be assigned a booking on that day`,
        });
      }

      // One job at a time for admin/franchise/staff: the partner already has a booking
      // that overlaps this one's time. The customer's own pick is not checked.
      const busyPartners = ownerOnly
        ? new Set<string>()
        : await partnersBusyDuring(
            tx,
            [partner.id],
            booking.id,
            booking.scheduledAt,
            await bookingDurationMinutes(tx, booking.id)
          );
      if (busyPartners.has(partner.id)) {
        throw new ORPCError("BAD_REQUEST", {
          message:
            "This partner already has another booking during this time slot",
        });
      }

      // Verify the partner offers every package in this booking.
      // We fetch the booking's items and the partner's active services in two
      // queries, then diff the sets in memory — no N+1.
      const items = await tx.query.bookingItems.findMany({
        where: { bookingId: booking.id },
      });

      const requiredPackageIds = new Set(items.map((item) => item.packageId));

      const offeredServices = await tx.query.partnerServices.findMany({
        where: {
          partnerId: partner.id,
          isActive: true,
        },
      });

      const offeredPackageIds = new Set(
        offeredServices.map((s) => s.packageId)
      );

      const missingPackageIds = [...requiredPackageIds].filter(
        (id) => !offeredPackageIds.has(id)
      );

      if (missingPackageIds.length > 0) {
        throw new ORPCError("BAD_REQUEST", {
          message: `Partner does not offer all packages in this booking. Missing package IDs: ${missingPackageIds.join(", ")}`,
        });
      }

      const now = new Date();

      // A request is decided by the admin, so no partner accept/reject step.
      const isRequest = booking.serviceSubCategoryId !== null;
      if (isRequest && ownerOnly) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Our team will choose the partner for this request",
        });
      }
      if (isRequest && booking.serviceSubCategoryId !== null) {
        // Only partners who listed this service can be sent.
        const [offers] = await tx
          .select({ id: partnerServices.id })
          .from(partnerServices)
          .innerJoin(
            servicePackages,
            eq(servicePackages.id, partnerServices.packageId)
          )
          .where(
            and(
              eq(partnerServices.partnerId, partner.id),
              eq(partnerServices.isActive, true),
              eq(servicePackages.subcategoryId, booking.serviceSubCategoryId)
            )
          )
          .limit(1);
        if (!offers) {
          throw new ORPCError("BAD_REQUEST", {
            message: "This partner has not listed this service",
          });
        }
      }
      // The partner is not asked: an assignment is accepted straight away and the
      // partner manages the job from My Jobs.
      const newStatus = BookingStatus.accepted;

      const [assignment] = await tx
        .insert(bookingAssignments)
        .values({
          bookingId: booking.id,
          partnerId: partner.id,
          status: "accepted",
          assignedAt: now,
          acceptedAt: now,
          rejectedAt: null,
          assignedBy: actorUserId,
        })
        .returning();

      if (!assignment) {
        throw new DatabaseError(
          "Failed to create assignment",
          "INSERT_FAILED",
          "bookingAssignments"
        );
      }

      await tx
        .update(bookings)
        .set({ status: newStatus })
        .where(eq(bookings.id, booking.id));

      await tx.insert(bookingStatusHistory).values({
        bookingId: booking.id,
        oldStatus: BookingStatus.pending,
        newStatus,
        changedBy: actorUserId,
      });

      return assignment;
    }),

  /**
   * Admin takes the partner off the booking (before they reach the customer), which puts it
   * back to 'pending' so `assign` can pick someone else.
   */
  unassign: async (
    bookingId: string,
    adminUserId: string,
    franchiseId?: string
  ): Promise<{ ok: true }> =>
    await db.transaction(async (tx) => {
      const booking = await tx.query.bookings.findFirst({
        where: { id: bookingId },
      });
      if (
        !booking ||
        (franchiseId !== undefined && booking.franchiseId !== franchiseId)
      ) {
        throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
      }

      if (
        booking.status !== BookingStatus.assigned &&
        booking.status !== BookingStatus.accepted
      ) {
        throw new ORPCError("BAD_REQUEST", {
          message: `A partner can only be changed while the booking is 'assigned' or 'accepted', current status: ${booking.status}`,
        });
      }

      // Declined/expired rows stay as history; the live one goes.
      await tx
        .delete(bookingAssignments)
        .where(
          and(
            eq(bookingAssignments.bookingId, booking.id),
            inArray(bookingAssignments.status, ["assigned", "accepted"])
          )
        );

      await tx
        .update(bookings)
        .set({ status: BookingStatus.pending })
        .where(eq(bookings.id, booking.id));

      await tx.insert(bookingStatusHistory).values({
        bookingId: booking.id,
        oldStatus: booking.status,
        newStatus: BookingStatus.pending,
        changedBy: adminUserId,
      });

      return { ok: true };
    }),

  // Exact partner base point, shown to the customer only after the partner
  // accepted (before that they only get the blurred pin from the list).
  getAssignedPartnerLocation: async (
    bookingId: string,
    customerId: string
  ): Promise<AssignedPartnerLocationOutput> => {
    const booking = await db.query.bookings.findFirst({
      where: { id: bookingId, customerId },
    });

    if (!booking) {
      throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
    }

    const visible: BookingStatus[] = [
      BookingStatus.accepted,
      BookingStatus.partner_arrived,
      BookingStatus.in_progress,
    ];

    if (!visible.includes(booking.status)) {
      throw new ORPCError("BAD_REQUEST", {
        message: "Partner location is available once the partner accepts",
      });
    }

    const [row] = await db
      .select({
        partnerId: bookingAssignments.partnerId,
        partnerName: partnerProfiles.fullName,
        kycVerified: sql<boolean>`exists (select 1 from partner_documents pd where pd.partner_id = ${partnerProfiles.id} and pd.verified)`,
        latitude: partnerLocations.latitude,
        longitude: partnerLocations.longitude,
      })
      .from(bookingAssignments)
      .innerJoin(
        partnerProfiles,
        eq(partnerProfiles.id, bookingAssignments.partnerId)
      )
      .innerJoin(
        partnerLocations,
        eq(partnerLocations.partnerId, bookingAssignments.partnerId)
      )
      .where(
        and(
          eq(bookingAssignments.bookingId, bookingId),
          eq(bookingAssignments.status, BookingAssignmentStatus.accepted)
        )
      )
      .limit(1);

    if (!row) {
      throw new DatabaseError(
        "Partner location not found",
        "NOT_FOUND",
        "partnerLocations"
      );
    }

    const distanceKm =
      (
        await partnerDistanceToAddresses(row.partnerId, [booking.addressId])
      ).get(booking.addressId)?.distanceKm ?? null;

    return {
      partnerName: row.partnerName,
      kycVerified: row.kycVerified,
      latitude: row.latitude,
      longitude: row.longitude,
      distanceKm,
    };
  },

  // Partners a customer can pick for their pending booking: approved, active,
  // offering every package in it, minus ones that already declined/expired.
  listAvailablePartners: async (
    bookingId: string,
    customerId: string
  ): Promise<AvailablePartnerOutput[]> => {
    const booking = await db.query.bookings.findFirst({
      where: { id: bookingId, customerId },
    });

    if (!booking) {
      throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
    }

    if (booking.status !== BookingStatus.pending) {
      throw new ORPCError("BAD_REQUEST", {
        message: "A partner can only be chosen for a pending booking",
      });
    }

    const items = await db.query.bookingItems.findMany({
      where: { bookingId },
    });
    const packageIds = [...new Set(items.map((i) => i.packageId))];

    if (packageIds.length === 0) {
      return [];
    }

    const address = await db.query.addresses.findFirst({
      where: { id: booking.addressId },
    });

    if (!address) {
      throw new DatabaseError("Address not found", "NOT_FOUND", "addresses");
    }

    // Where the customer is. Partners are measured against this point.
    const customerPoint = sql`ST_SetSRID(ST_MakePoint(${address.longitude}::float8, ${address.latitude}::float8), 4326)::geography`;
    const partnerPoint = sql`"partner_locations"."location"`;
    const distanceM = sql`ST_Distance(${partnerPoint}, ${customerPoint})`;

    const offering = db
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

    const declined = db
      .select({ partnerId: bookingAssignments.partnerId })
      .from(bookingAssignments)
      .where(
        and(
          eq(bookingAssignments.bookingId, bookingId),
          inArray(bookingAssignments.status, ["rejected", "expired"])
        )
      );

    const candidates = await db
      .select({
        partnerId: partnerProfiles.id,
        fullName: partnerProfiles.fullName,
        bio: partnerProfiles.bio,
        experienceYears: partnerProfiles.experienceYears,
        averageRating: partnerProfiles.averageRating,
        totalReviews: partnerProfiles.totalReviews,
        completedJobs: partnerProfiles.completedJobs,
        onlineStatus: partnerProfiles.onlineStatus,
        kycVerified: sql<boolean>`exists (select 1 from partner_documents pd where pd.partner_id = ${partnerProfiles.id} and pd.verified)`,
        serviceRadiusKm: partnerLocations.serviceRadiusKm,
        distanceKm: sql<number>`round((${distanceM} / 1000)::numeric, 1)::float8`,
        // ~550 m grid: the exact point never leaves the server before accept.
        approxLatitude: sql<string>`ST_Y(ST_SnapToGrid(${partnerPoint}::geometry, 0.005))::text`,
        approxLongitude: sql<string>`ST_X(ST_SnapToGrid(${partnerPoint}::geometry, 0.005))::text`,
      })
      .from(partnerProfiles)
      // No location set -> partner is not listed.
      .innerJoin(
        partnerLocations,
        eq(partnerLocations.partnerId, partnerProfiles.id)
      )
      .where(
        and(
          eq(partnerProfiles.approvalStatus, PartnerApprovalStatus.approved),
          eq(partnerProfiles.status, PartnerStatus.active),
          // Only partners of the franchise that covers this booking.
          eq(partnerProfiles.franchiseId, booking.franchiseId),
          inArray(partnerProfiles.id, offering),
          notInArray(partnerProfiles.id, declined),
          // Customer must be inside the radius the partner chose.
          sql`ST_DWithin(${partnerPoint}, ${customerPoint}, ${partnerLocations.serviceRadiusKm} * 1000)`
        )
      )
      .orderBy(
        desc(partnerProfiles.onlineStatus),
        asc(distanceM),
        desc(partnerProfiles.averageRating)
      );

    // Partners who are off on the booking's weekday are not offered.
    const off = await partnersOffOn(
      db,
      candidates.map((c) => c.partnerId),
      booking.scheduledAt
    );
    return candidates.filter((c) => !off.has(c.partnerId));
  },

  respondToAssignment: async (
    input: RespondToAssignmentInput,
    userId: string
  ): Promise<BookingAssignmentOutput> =>
    await db.transaction(async (tx) => {
      const assignment = await tx.query.bookingAssignments.findFirst({
        where: { id: input.assignmentId },
        with: { booking: true },
      });

      if (!assignment) {
        throw new DatabaseError(
          "Assignment not found",
          "NOT_FOUND",
          "bookingAssignments"
        );
      }

      const partner = await tx.query.partnerProfiles.findFirst({
        where: { userId },
      });

      if (!partner || assignment.partnerId !== partner.id) {
        throw new ORPCError("FORBIDDEN", {
          message: "You are not the assigned partner for this booking",
        });
      }

      if (assignment.status !== BookingAssignmentStatus.assigned) {
        throw new ORPCError("BAD_REQUEST", {
          message: `Assignment cannot be responded to in its current status: ${assignment.status}`,
        });
      }

      // e.g. the customer cancelled while the request was open.
      if (assignment.booking?.status !== BookingStatus.assigned) {
        throw new ORPCError("BAD_REQUEST", {
          message: "This booking is no longer waiting for a response",
        });
      }

      const now = new Date();

      if (input.accept) {
        const [updated] = await tx
          .update(bookingAssignments)
          .set({
            status: BookingAssignmentStatus.accepted,
            acceptedAt: now,
          })
          .where(
            and(
              eq(bookingAssignments.id, assignment.id),
              eq(bookingAssignments.status, BookingAssignmentStatus.assigned)
            )
          )
          .returning();

        if (!updated) {
          throw new DatabaseError(
            "Failed to update assignment",
            "UPDATE_FAILED",
            "bookingAssignments"
          );
        }

        await tx
          .update(bookings)
          .set({ status: BookingStatus.accepted })
          .where(eq(bookings.id, assignment.bookingId));

        await tx.insert(bookingStatusHistory).values({
          bookingId: assignment.bookingId,
          oldStatus: BookingStatus.assigned,
          newStatus: BookingStatus.accepted,
          changedBy: userId,
        });

        return updated;
      }

      const [updated] = await tx
        .update(bookingAssignments)
        .set({
          status: BookingAssignmentStatus.rejected,
          rejectedAt: now,
        })
        .where(
          and(
            eq(bookingAssignments.id, assignment.id),
            eq(bookingAssignments.status, BookingAssignmentStatus.assigned)
          )
        )
        .returning();

      if (!updated) {
        throw new DatabaseError(
          "Failed to update assignment",
          "UPDATE_FAILED",
          "bookingAssignments"
        );
      }

      await tx
        .update(bookings)
        .set({ status: BookingStatus.pending })
        .where(eq(bookings.id, assignment.bookingId));

      await tx.insert(bookingStatusHistory).values({
        bookingId: assignment.bookingId,
        oldStatus: BookingStatus.assigned,
        newStatus: BookingStatus.pending,
        changedBy: userId,
      });

      return updated;
    }),

  updateStatus: async (
    input: UpdateBookingStatusParsed,
    userId: string
  ): Promise<BookingOutput> => {
    const { booking: result, issued } = await db.transaction(async (tx) => {
      // The start code made on arrival; it is handed out only after this commits.
      let issued: IssuedStartCode | null = null;

      const partner = await tx.query.partnerProfiles.findFirst({
        where: { userId },
      });

      if (!partner) {
        throw new DatabaseError(
          "Partner profile not found",
          "NOT_FOUND",
          "partnerProfiles"
        );
      }

      const booking = await tx.query.bookings.findFirst({
        where: { id: input.bookingId },
      });

      if (!booking) {
        throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
      }

      const assignment = await tx.query.bookingAssignments.findFirst({
        where: {
          bookingId: booking.id,
          partnerId: partner.id,
          status: BookingAssignmentStatus.accepted,
        },
      });

      if (!assignment) {
        throw new ORPCError("FORBIDDEN", {
          message: "You do not have an accepted assignment for this booking",
        });
      }

      const allowedTransitions: Record<string, BookingStatus> = {
        [BookingStatus.accepted]: BookingStatus.partner_arrived,
        [BookingStatus.partner_arrived]: BookingStatus.in_progress,
        [BookingStatus.in_progress]: BookingStatus.completed,
      };

      const expectedCurrent = Object.keys(allowedTransitions).find(
        (from) => allowedTransitions[from] === input.status
      );

      if (booking.status !== expectedCurrent) {
        throw new ORPCError("BAD_REQUEST", {
          message: `Cannot transition to '${input.status}' from current status '${booking.status}'`,
        });
      }

      // "Arrived" tells the customer the partner is at the door, so it cannot be
      // said a day early: it opens shortly before the slot.
      if (input.status === BookingStatus.partner_arrived) {
        const opensAt = new Date(
          booking.scheduledAt.getTime() - ARRIVAL_LEAD_HOURS * 60 * 60 * 1000
        );
        if (Date.now() < opensAt.getTime()) {
          throw new ORPCError("BAD_REQUEST", {
            message: `Too early to mark as arrived. You can do it from ${opensAt.toLocaleString(
              "en-IN",
              { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }
            )}.`,
          });
        }
      }

      // ...and only from the customer's address, so the partner's position must
      // come with it. A phone's own accuracy radius is allowed on top (capped).
      if (input.status === BookingStatus.partner_arrived) {
        const { location } = input;
        if (location === undefined) {
          throw new ORPCError("BAD_REQUEST", {
            message:
              "We could not read your location. Allow location access and try again.",
          });
        }

        const address = await tx.query.addresses.findFirst({
          where: { id: booking.addressId },
          columns: { latitude: true, longitude: true },
        });
        if (address) {
          const meters = metersBetween(location, {
            latitude: Number(address.latitude),
            longitude: Number(address.longitude),
          });
          const allowed =
            ARRIVAL_RADIUS_METERS + Math.min(location.accuracyMeters ?? 0, 200);
          if (meters > allowed) {
            const away =
              meters < 1000
                ? `${Math.round(meters / 10) * 10} m`
                : `${(meters / 1000).toFixed(1)} km`;
            throw new ORPCError("BAD_REQUEST", {
              message: `You are about ${away} from the customer's address. Mark arrival once you are there.`,
            });
          }
        }
      }

      // The job can only start once the before photos and problem note went to admin.
      if (
        input.status === BookingStatus.in_progress &&
        booking.partnerReportSentAt === null
      ) {
        throw new ORPCError("BAD_REQUEST", {
          message:
            "Add before photos and a problem description, then send them to admin before starting the job",
        });
      }

      // ...and, with the start code switched on, only with the code the customer gave.
      if (
        input.status === BookingStatus.in_progress &&
        StartOtpService.isEnabled()
      ) {
        await StartOtpService.verify(booking.id, input.otp);
      }

      const [updated] = await tx
        .update(bookings)
        .set({ status: input.status })
        .where(eq(bookings.id, booking.id))
        .returning();

      if (!updated) {
        throw new DatabaseError(
          "Failed to update booking status",
          "UPDATE_FAILED",
          "bookings"
        );
      }

      await tx.insert(bookingStatusHistory).values({
        bookingId: booking.id,
        oldStatus: booking.status,
        newStatus: input.status,
        changedBy: userId,
      });

      if (StartOtpService.isEnabled()) {
        if (input.status === BookingStatus.partner_arrived) {
          issued = await StartOtpService.issue(tx, booking.id);
        } else if (input.status === BookingStatus.in_progress) {
          await StartOtpService.consume(tx, booking.id);
        }
      }

      if (input.status === BookingStatus.completed) {
        // Partner share, our royalty and the franchise net are frozen now and
        // held for the hold period (see lib/earnings.ts).
        await recordEarning(tx, {
          bookingId: booking.id,
          partnerId: partner.id,
          franchiseId: booking.franchiseId,
          grossAmount: booking.totalAmount,
        });
      }

      return { booking: { ...updated, hasReview: false }, issued };
    });

    if (issued !== null) {
      void StartOtpService.deliver(issued);
    }
    return result;
  },

  uploadImage: async (
    input: UploadBookingImageInput,
    userId: string,
    role: "partner" | "admin"
  ): Promise<BookingImageOutput> => {
    const booking = await db.query.bookings.findFirst({
      where: { id: input.bookingId },
    });

    if (!booking) {
      throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
    }

    if (role === Role.partner) {
      const partner = await db.query.partnerProfiles.findFirst({
        where: { userId },
      });

      if (!partner) {
        throw new DatabaseError(
          "Partner profile not found",
          "NOT_FOUND",
          "partnerProfiles"
        );
      }

      const assignment = await db.query.bookingAssignments.findFirst({
        where: {
          bookingId: booking.id,
          partnerId: partner.id,
          status: BookingAssignmentStatus.accepted,
        },
      });

      if (!assignment) {
        throw new ORPCError("FORBIDDEN", {
          message: "You do not have an accepted assignment for this booking",
        });
      }
    }

    if (role === Role.partner && input.type === "before") {
      if (booking.partnerReportSentAt !== null) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Before photos were already sent to admin",
        });
      }
      const [{ total } = { total: 0 }] = await db
        .select({ total: count() })
        .from(bookingImages)
        .where(
          and(
            eq(bookingImages.bookingId, booking.id),
            eq(bookingImages.type, "before")
          )
        );
      if (total >= MAX_BEFORE_PHOTOS) {
        throw new ORPCError("BAD_REQUEST", {
          message: `You can add at most ${MAX_BEFORE_PHOTOS} before photos`,
        });
      }
    }

    const { url } = await imageUploader.public(input.image, "booking-images");

    const [image] = await db
      .insert(bookingImages)
      .values({
        bookingId: booking.id,
        uploadedBy: userId,
        imageUrl: url,
        type: input.type,
      })
      .returning();

    if (!image) {
      throw new DatabaseError(
        "Failed to save booking image",
        "INSERT_FAILED",
        "bookingImages"
      );
    }

    return image;
  },

  /**
   * The partner takes back a photo they uploaded by mistake: a before photo until the report
   * goes to admin, an after photo while the job is in progress. Never the customer's photos.
   */
  deleteImage: async (imageId: string, userId: string): Promise<{ ok: true }> => {
    const partner = await db.query.partnerProfiles.findFirst({
      where: { userId },
      columns: { id: true },
    });
    if (!partner) {
      throw new DatabaseError(
        "Partner profile not found",
        "NOT_FOUND",
        "partnerProfiles"
      );
    }

    const [image] = await db
      .select()
      .from(bookingImages)
      .where(eq(bookingImages.id, imageId))
      .limit(1);
    if (!image) {
      throw new DatabaseError("Photo not found", "NOT_FOUND", "bookingImages");
    }

    const assignment = await db.query.bookingAssignments.findFirst({
      where: {
        bookingId: image.bookingId,
        partnerId: partner.id,
        status: BookingAssignmentStatus.accepted,
      },
    });
    if (!assignment || image.uploadedBy !== userId) {
      throw new ORPCError("FORBIDDEN", {
        message: "You can only remove photos you uploaded for your own job",
      });
    }

    const booking = await db.query.bookings.findFirst({
      where: { id: image.bookingId },
      columns: { status: true, partnerReportSentAt: true },
    });
    if (!booking) {
      throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
    }

    if (image.type === "before") {
      if (
        booking.partnerReportSentAt !== null ||
        booking.status !== BookingStatus.partner_arrived
      ) {
        throw new ORPCError("BAD_REQUEST", {
          message: "Before photos were already sent to admin and cannot be removed",
        });
      }
    } else if (image.type === "after") {
      if (booking.status !== BookingStatus.in_progress) {
        throw new ORPCError("BAD_REQUEST", {
          message: "After photos can only be removed while the job is in progress",
        });
      }
    } else {
      throw new ORPCError("BAD_REQUEST", {
        message: "This photo cannot be removed",
      });
    }

    await db.delete(bookingImages).where(eq(bookingImages.id, image.id));

    // The file goes too. A failure here leaves only an unlinked file, so it is logged, not thrown.
    const key = storage.publicKeyOf(image.imageUrl);
    if (key !== null) {
      try {
        await storage.delete(key, "public");
      } catch (error) {
        logger.error("[bookings] could not delete a removed photo from storage", error);
      }
    }

    return { ok: true };
  },

  /** Partner sends the before photos and the problem description to the admin panel. */
  submitReport: async (
    input: SubmitJobReportParsed,
    userId: string
  ): Promise<BookingOutput> => {
    const partner = await db.query.partnerProfiles.findFirst({
      where: { userId },
    });
    if (!partner) {
      throw new DatabaseError(
        "Partner profile not found",
        "NOT_FOUND",
        "partnerProfiles"
      );
    }

    const booking = await db.query.bookings.findFirst({
      where: { id: input.bookingId },
    });
    if (!booking) {
      throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
    }

    const assignment = await db.query.bookingAssignments.findFirst({
      where: {
        bookingId: booking.id,
        partnerId: partner.id,
        status: BookingAssignmentStatus.accepted,
      },
    });
    if (!assignment) {
      throw new ORPCError("FORBIDDEN", {
        message: "You do not have an accepted assignment for this booking",
      });
    }

    if (booking.status !== BookingStatus.partner_arrived) {
      throw new ORPCError("BAD_REQUEST", {
        message: "Mark yourself as arrived before sending the report",
      });
    }
    if (booking.partnerReportSentAt !== null) {
      throw new ORPCError("BAD_REQUEST", {
        message: "The report was already sent to admin",
      });
    }

    const [{ total } = { total: 0 }] = await db
      .select({ total: count() })
      .from(bookingImages)
      .where(
        and(
          eq(bookingImages.bookingId, booking.id),
          eq(bookingImages.type, "before")
        )
      );
    if (total < 1) {
      throw new ORPCError("BAD_REQUEST", {
        message: "Add at least 1 before photo",
      });
    }

    const [updated] = await db
      .update(bookings)
      .set({
        partnerReport: input.description,
        partnerReportSentAt: new Date(),
      })
      .where(eq(bookings.id, booking.id))
      .returning();
    if (!updated) {
      throw new DatabaseError(
        "Failed to save report",
        "UPDATE_FAILED",
        "bookings"
      );
    }
    return { ...updated, hasReview: false };
  },

  getMyBookings: async (
    input: OffsetPaginationParsed & {
      status?: BookingStatus;
      statuses?: BookingStatus[];
      search?: string;
    },
    userId: string
  ): Promise<OffsetPaginationResult<BookingOutput>> => {
    const { page, pageSize, status, statuses, search } = input;

    // `and` skips undefined entries.
    const filters: (SQL | undefined)[] = [eq(bookings.customerId, userId)];
    if (status !== undefined) {
      filters.push(eq(bookings.status, status));
    }
    if (statuses !== undefined) {
      filters.push(inArray(bookings.status, statuses));
    }
    if (search) {
      // Typed text is matched literally: escape LIKE's wildcards.
      const like = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
      filters.push(
        or(
          ilike(bookings.bookingNumber, like),
          inArray(
            bookings.id,
            db
              .select({ id: bookingItems.bookingId })
              .from(bookingItems)
              .innerJoin(
                servicePackages,
                eq(bookingItems.packageId, servicePackages.id)
              )
              .where(ilike(servicePackages.name, like))
          ),
          inArray(
            bookings.serviceSubCategoryId,
            db
              .select({ id: serviceSubCategories.id })
              .from(serviceSubCategories)
              .where(ilike(serviceSubCategories.name, like))
          )
        )
      );
    }
    const where = and(...filters);

    const rows = await db
      .select()
      .from(bookings)
      .where(where)
      .orderBy(desc(bookings.scheduledAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    const [countRow] = await db
      .select({ value: count() })
      .from(bookings)
      .where(where);

    const total = countRow?.value ?? 0;

    const bookingIds = rows.map((r) => r.id);
    const reviewedBookings =
      bookingIds.length > 0
        ? await db
            .select({ bookingId: reviews.bookingId })
            .from(reviews)
            .where(inArray(reviews.bookingId, bookingIds))
        : [];

    const reviewedBookingIdSet = new Set(
      reviewedBookings.map((r) => r.bookingId)
    );

    const details = await bookingContext(bookingIds);

    // What each booking is for, for the customer's booking list: the package
    // names in order, and the first package photo as the thumbnail.
    const itemRows =
      bookingIds.length > 0
        ? await db
            .select({
              bookingId: bookingItems.bookingId,
              name: servicePackages.name,
              image: servicePackages.image,
            })
            .from(bookingItems)
            .innerJoin(
              servicePackages,
              eq(bookingItems.packageId, servicePackages.id)
            )
            .where(inArray(bookingItems.bookingId, bookingIds))
            .orderBy(asc(bookingItems.createdAt))
        : [];
    const names = new Map<string, string[]>();
    const covers = new Map<string, string>();
    for (const item of itemRows) {
      names.set(item.bookingId, [...(names.get(item.bookingId) ?? []), item.name]);
      if (item.image && !covers.has(item.bookingId)) {
        covers.set(item.bookingId, item.image);
      }
    }

    const items: BookingOutput[] = rows.map((r) => ({
      ...r,
      hasReview: reviewedBookingIdSet.has(r.id),
      serviceName: details.get(r.id)?.serviceName ?? null,
      packageNames: names.get(r.id) ?? [],
      coverImage: covers.get(r.id) ?? null,
    }));

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  },

  getMyBookingById: async (
    bookingId: string,
    userId: string
  ): Promise<CustomerBookingDetailOutput> => {
    const [row] = await db
      .select({
        booking: bookings,
        address: addresses,
      })
      .from(bookings)
      .innerJoin(addresses, eq(bookings.addressId, addresses.id))
      .where(and(eq(bookings.id, bookingId), eq(bookings.customerId, userId)))
      .limit(1);

    if (!row) {
      throw new DatabaseError(
        "Booking not found or does not belong to you",
        "NOT_FOUND",
        "bookings"
      );
    }

    const items = await db
      .select({
        id: bookingItems.id,
        packageId: bookingItems.packageId,
        packageName: servicePackages.name,
        quantity: bookingItems.quantity,
        unitPrice: bookingItems.unitPrice,
        totalPrice: bookingItems.totalPrice,
      })
      .from(bookingItems)
      .innerJoin(
        servicePackages,
        eq(bookingItems.packageId, servicePackages.id)
      )
      .where(eq(bookingItems.bookingId, bookingId));

    const assignment = await db
      .select({
        id: partnerProfiles.id,
        name: partnerProfiles.fullName,
        averageRating: partnerProfiles.averageRating,
        totalReviews: partnerProfiles.totalReviews,
      })
      .from(bookingAssignments)
      .innerJoin(
        partnerProfiles,
        eq(bookingAssignments.partnerId, partnerProfiles.id)
      )
      .where(
        and(
          eq(bookingAssignments.bookingId, bookingId),
          inArray(bookingAssignments.status, [
            BookingAssignmentStatus.assigned,
            BookingAssignmentStatus.accepted,
          ])
        )
      )
      .limit(1);

    const partnerInfo = assignment[0] ?? null;

    const review = await db.query.reviews.findFirst({
      where: { bookingId: row.booking.id },
      columns: { id: true },
    });

    // The customer's own problem photos plus the partner's before/after
    // photos of the job.
    const images = await db
      .select()
      .from(bookingImages)
      .where(eq(bookingImages.bookingId, bookingId))
      .orderBy(asc(bookingImages.createdAt));

    return {
      ...row.booking,
      address: row.address,
      items,
      images,
      partner: partnerInfo,
      hasReview: Boolean(review),
    };
  },

  getMyAssignments: async (
    input: OffsetPaginationParsed & {
      status?: BookingAssignmentStatus;
      scope?: "active" | "past";
    },
    userId: string
  ): Promise<OffsetPaginationResult<PartnerAssignmentItemOutput>> => {
    const { page, pageSize, status, scope } = input;

    const partner = await db.query.partnerProfiles.findFirst({
      where: { userId },
    });

    if (!partner) {
      throw new DatabaseError(
        "Partner profile not found",
        "NOT_FOUND",
        "partnerProfiles"
      );
    }

    // `and` skips undefined entries.
    const filters: (SQL | undefined)[] = [
      eq(bookingAssignments.partnerId, partner.id),
    ];
    if (status !== undefined) {
      filters.push(eq(bookingAssignments.status, status));
    }
    // A job is done once its booking is completed, cancelled or refunded.
    const done = [
      BookingStatus.completed,
      BookingStatus.cancelled,
      BookingStatus.refunded,
    ];
    const accepted = eq(
      bookingAssignments.status,
      BookingAssignmentStatus.accepted
    );
    if (scope === "active") {
      filters.push(
        or(
          eq(bookingAssignments.status, BookingAssignmentStatus.assigned),
          and(accepted, notInArray(bookings.status, done))
        )
      );
    } else if (scope === "past") {
      filters.push(
        or(
          eq(bookingAssignments.status, BookingAssignmentStatus.rejected),
          and(accepted, inArray(bookings.status, done))
        )
      );
    }
    const where = and(...filters);

    const rows = await db
      .select({
        assignment: bookingAssignments,
        booking: bookings,
        customer: users,
        address: addresses,
      })
      .from(bookingAssignments)
      .innerJoin(bookings, eq(bookingAssignments.bookingId, bookings.id))
      .innerJoin(users, eq(bookings.customerId, users.id))
      .innerJoin(addresses, eq(bookings.addressId, addresses.id))
      .where(where)
      .orderBy(
        scope === "past"
          ? desc(bookings.scheduledAt)
          : desc(bookingAssignments.assignedAt)
      )
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    // Joined to bookings because `scope` filters on the booking's status.
    const [countRow] = await db
      .select({ value: count() })
      .from(bookingAssignments)
      .innerJoin(bookings, eq(bookingAssignments.bookingId, bookings.id))
      .where(where);

    const total = countRow?.value ?? 0;

    const bookingIds = rows.map((r) => r.booking.id);
    const itemCounts =
      bookingIds.length > 0
        ? await db
            .select({
              bookingId: bookingItems.bookingId,
              itemCount: count(),
            })
            .from(bookingItems)
            .where(inArray(bookingItems.bookingId, bookingIds))
            .groupBy(bookingItems.bookingId)
        : [];

    const itemCountMap = new Map<string, number>();
    for (const ic of itemCounts) {
      itemCountMap.set(ic.bookingId, ic.itemCount);
    }

    const distances = await partnerDistanceToAddresses(
      partner.id,
      rows.map((r) => r.address.id)
    );

    const details = await bookingContext(bookingIds);
    const packageNameMap = await bookingPackageNames(bookingIds);

    const items: PartnerAssignmentItemOutput[] = rows.map((r) => {
      // Rejected/expired requests must not reveal contact details.
      const isAccepted =
        r.assignment.status === BookingAssignmentStatus.accepted &&
        r.booking.status !== BookingStatus.cancelled;
      const dist = distances.get(r.address.id);
      return {
        ...r.assignment,
        booking: {
          bookingNumber: r.booking.bookingNumber,
          status: r.booking.status,
          scheduledAt: r.booking.scheduledAt,
          totalAmount: r.booking.totalAmount,
          customerName: r.customer.name,
          // Partners never see the customer's phone number.
          customerPhone: null,
          addressLine: isAccepted
            ? `${r.address.addressLine1}, ${r.address.city}`
            : `${r.address.city}, ${r.address.state}`,
          totalItems: itemCountMap.get(r.booking.id) ?? 0,
          // A request names its service; a cart booking is titled by its packages.
          serviceName:
            details.get(r.booking.id)?.serviceName ??
            packageTitle(packageNameMap.get(r.booking.id)),
          problem: r.booking.notes,
          distanceKm: dist?.distanceKm ?? null,
          withinServiceRadius: dist?.within ?? null,
        },
      };
    });

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  },

  getPartnerBookingById: async (
    bookingId: string,
    userId: string
  ): Promise<PartnerBookingOutput> => {
    const partner = await db.query.partnerProfiles.findFirst({
      where: { userId },
    });

    if (!partner) {
      throw new DatabaseError(
        "Partner profile not found",
        "NOT_FOUND",
        "partnerProfiles"
      );
    }

    const assignment = await db.query.bookingAssignments.findFirst({
      where: {
        bookingId,
        partnerId: partner.id,
      },
    });

    if (!assignment) {
      throw new DatabaseError(
        "Booking assignment not found for this partner",
        "NOT_FOUND",
        "bookingAssignments"
      );
    }

    const [row] = await db
      .select({
        booking: bookings,
        customer: users,
        address: addresses,
      })
      .from(bookings)
      .innerJoin(users, eq(bookings.customerId, users.id))
      .innerJoin(addresses, eq(bookings.addressId, addresses.id))
      .where(eq(bookings.id, bookingId))
      .limit(1);

    if (!row) {
      throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
    }

    const items = await db
      .select({
        id: bookingItems.id,
        bookingId: bookingItems.bookingId,
        packageId: bookingItems.packageId,
        packageName: servicePackages.name,
        quantity: bookingItems.quantity,
        unitPrice: bookingItems.unitPrice,
        totalPrice: bookingItems.totalPrice,
      })
      .from(bookingItems)
      .innerJoin(
        servicePackages,
        eq(bookingItems.packageId, servicePackages.id)
      )
      .where(eq(bookingItems.bookingId, bookingId));

    const images = await db
      .select()
      .from(bookingImages)
      .where(eq(bookingImages.bookingId, bookingId));

    const isAccepted =
      assignment.status === BookingAssignmentStatus.accepted &&
      row.booking.status !== BookingStatus.cancelled;

    const reviewRow = await db.query.reviews.findFirst({
      where: { bookingId },
      columns: { id: true },
    });

    const dist = (
      await partnerDistanceToAddresses(partner.id, [row.address.id])
    ).get(row.address.id);

    return {
      ...row.booking,
      hasReview: Boolean(reviewRow),
      distanceKm: dist?.distanceKm ?? null,
      withinServiceRadius: dist?.within ?? null,
      customer: {
        id: row.customer.id,
        name: row.customer.name,
        email: row.customer.email,
        // Partners never see the customer's phone number.
        phone: null,
      },
      address: {
        id: row.address.id,
        userId: row.address.userId,
        label: row.address.label,
        fullName: isAccepted ? row.address.fullName : null,
        phone: null,
        addressLine1: isAccepted ? row.address.addressLine1 : null,
        addressLine2: isAccepted ? row.address.addressLine2 : null,
        landmark: isAccepted ? row.address.landmark : null,
        city: row.address.city,
        state: row.address.state,
        country: row.address.country,
        postalCode: row.address.postalCode,
        latitude: isAccepted ? row.address.latitude : null,
        longitude: isAccepted ? row.address.longitude : null,
        isDefault: row.address.isDefault,
        createdAt: row.address.createdAt,
        updatedAt: row.address.updatedAt,
      },
      items,
      images,
      assignment: {
        id: assignment.id,
        status: assignment.status,
        assignedAt: assignment.assignedAt,
        acceptedAt: assignment.acceptedAt,
        rejectedAt: assignment.rejectedAt,
      },
    };
  },

  listAll: async (
    input: OffsetPaginationParsed & {
      status?: BookingStatus;
      statuses?: BookingStatus[];
      customerId?: string;
      partnerId?: string;
      search?: string;
      /** YYYY-MM-DD, inclusive; matched against the scheduled time. */
      dateFrom?: string;
      dateTo?: string;
      date?: string;
      todayUnassigned?: boolean;
    },
    franchiseId?: string
  ): Promise<OffsetPaginationResult<AdminBookingOutput>> => {
    const {
      page,
      pageSize,
      status,
      statuses,
      customerId,
      partnerId,
      search,
      dateFrom,
      dateTo,
      date,
      todayUnassigned,
    } = input;

    const filters: SQL[] = [];
    if (franchiseId !== undefined) {
      filters.push(eq(bookings.franchiseId, franchiseId));
    }
    if (todayUnassigned === true) {
      const istToday = new Date(Date.now() + 5.5 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);
      const { start, end } = dayBounds(istToday);
      filters.push(eq(bookings.status, BookingStatus.pending));
      const todayCond = or(
        and(gte(bookings.scheduledAt, start), lt(bookings.scheduledAt, end)),
        and(gte(bookings.createdAt, start), lt(bookings.createdAt, end))
      );
      if (todayCond !== undefined) {
        filters.push(todayCond);
      }
    } else if (status !== undefined) {
      filters.push(eq(bookings.status, status));
    }
    if (date !== undefined) {
      const { start, end } = dayBounds(date);
      filters.push(gte(bookings.scheduledAt, start), lt(bookings.scheduledAt, end));
    }
    if (customerId !== undefined) {
      filters.push(eq(bookings.customerId, customerId));
    }
    if (statuses !== undefined && statuses.length > 0) {
      filters.push(inArray(bookings.status, statuses));
    }
    if (partnerId !== undefined) {
      filters.push(
        exists(
          db
            .select({ id: bookingAssignments.id })
            .from(bookingAssignments)
            .where(
              and(
                eq(bookingAssignments.bookingId, bookings.id),
                eq(bookingAssignments.partnerId, partnerId),
                inArray(bookingAssignments.status, [
                  BookingAssignmentStatus.assigned,
                  BookingAssignmentStatus.accepted,
                ])
              )
            )
        )
      );
    }
    if (dateFrom !== undefined) {
      filters.push(gte(bookings.scheduledAt, new Date(`${dateFrom}T00:00:00`)));
    }
    if (dateTo !== undefined) {
      filters.push(
        lt(
          bookings.scheduledAt,
          new Date(new Date(`${dateTo}T00:00:00`).getTime() + 86_400_000)
        )
      );
    }
    if (search !== undefined && search.trim() !== "") {
      const pattern = `%${search.trim()}%`;
      // Also the name of the partner on the booking.
      const byPartner = db
        .select({ id: bookingAssignments.bookingId })
        .from(bookingAssignments)
        .innerJoin(partnerProfiles, eq(partnerProfiles.id, bookingAssignments.partnerId))
        .where(ilike(partnerProfiles.fullName, pattern));
      const searchCond = or(
        ilike(bookings.bookingNumber, pattern),
        ilike(users.name, pattern),
        ilike(users.phone, pattern),
        ilike(users.email, pattern),
        inArray(bookings.id, byPartner)
      );
      if (searchCond !== undefined) {
        filters.push(searchCond);
      }
    }
    const where = filters.length > 0 ? and(...filters) : undefined;

    const rows = await db
      .select()
      .from(bookings)
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(where)
      .orderBy(desc(bookings.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    // The search joins users, so the count must too.
    const [countRow] = await db
      .select({ value: count() })
      .from(bookings)
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(where);

    const total = countRow?.value ?? 0;

    // Fetch items with package names for all bookings in this page
    const bookingIds = rows.map((r) => r.bookings.id);
    const allItems =
      bookingIds.length > 0
        ? await db
            .select({
              id: bookingItems.id,
              bookingId: bookingItems.bookingId,
              packageId: bookingItems.packageId,
              packageName: servicePackages.name,
              quantity: bookingItems.quantity,
              unitPrice: bookingItems.unitPrice,
              totalPrice: bookingItems.totalPrice,
            })
            .from(bookingItems)
            .innerJoin(
              servicePackages,
              eq(bookingItems.packageId, servicePackages.id)
            )
            .where(inArray(bookingItems.bookingId, bookingIds))
        : [];

    const itemsByBookingId = new Map<string, typeof allItems>();
    for (const item of allItems) {
      const list = itemsByBookingId.get(item.bookingId) ?? [];
      list.push(item);
      itemsByBookingId.set(item.bookingId, list);
    }

    const reviewedBookings =
      bookingIds.length > 0
        ? await db
            .select({ bookingId: reviews.bookingId })
            .from(reviews)
            .where(inArray(reviews.bookingId, bookingIds))
        : [];

    const reviewedBookingIdSet = new Set(
      reviewedBookings.map((r) => r.bookingId)
    );

    const activeAssignments =
      bookingIds.length > 0
        ? await db
            .select({
              bookingId: bookingAssignments.bookingId,
              partnerId: bookingAssignments.partnerId,
              fullName: partnerProfiles.fullName,
            })
            .from(bookingAssignments)
            .innerJoin(
              partnerProfiles,
              eq(bookingAssignments.partnerId, partnerProfiles.id)
            )
            .where(
              and(
                inArray(bookingAssignments.bookingId, bookingIds),
                inArray(bookingAssignments.status, [
                  BookingAssignmentStatus.assigned,
                  BookingAssignmentStatus.accepted,
                ])
              )
            )
            .orderBy(desc(bookingAssignments.assignedAt))
        : [];

    const assignedPartnerMap = new Map<
      string,
      { partnerId: string; fullName: string }
    >();
    for (const a of activeAssignments) {
      if (!assignedPartnerMap.has(a.bookingId)) {
        assignedPartnerMap.set(a.bookingId, {
          partnerId: a.partnerId,
          fullName: a.fullName,
        });
      }
    }

    const details = await bookingContext(bookingIds);

    // What each job earned (the franchise's net and our royalty).
    const earningRows =
      bookingIds.length === 0
        ? []
        : await db
            .select({
              bookingId: partnerEarnings.bookingId,
              franchiseFee: partnerEarnings.franchiseFee,
              platformFee: partnerEarnings.platformFee,
            })
            .from(partnerEarnings)
            .where(inArray(partnerEarnings.bookingId, bookingIds));

    const items: AdminBookingOutput[] = rows.map((r) => {
      const partner = assignedPartnerMap.get(r.bookings.id);
      const earning = earningRows.find((e) => e.bookingId === r.bookings.id);
      return {
        ...r.bookings,
        ...details.get(r.bookings.id),
        assignedPartnerId: partner?.partnerId ?? null,
        assignedPartnerName: partner?.fullName ?? null,
        hasReview: reviewedBookingIdSet.has(r.bookings.id),
        customerName: r.users.name,
        customerEmail: r.users.email,
        franchiseAmount: earning?.franchiseFee ?? null,
        royaltyAmount: earning?.platformFee ?? null,
        items: itemsByBookingId.get(r.bookings.id) ?? [],
      };
    });

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  },

  getById: async (
    bookingId: string,
    franchiseId?: string
  ): Promise<AdminBookingOutput> => {
    const [row] = await db
      .select()
      .from(bookings)
      .innerJoin(users, eq(bookings.customerId, users.id))
      .where(
        franchiseId === undefined
          ? eq(bookings.id, bookingId)
          : and(
              eq(bookings.id, bookingId),
              eq(bookings.franchiseId, franchiseId)
            )
      )
      .limit(1);

    if (!row) {
      throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
    }

    const bookingItemRows = await db
      .select({
        id: bookingItems.id,
        bookingId: bookingItems.bookingId,
        packageId: bookingItems.packageId,
        packageName: servicePackages.name,
        quantity: bookingItems.quantity,
        unitPrice: bookingItems.unitPrice,
        totalPrice: bookingItems.totalPrice,
      })
      .from(bookingItems)
      .innerJoin(
        servicePackages,
        eq(bookingItems.packageId, servicePackages.id)
      )
      .where(eq(bookingItems.bookingId, bookingId));

    const reviewRow = await db.query.reviews.findFirst({
      where: { bookingId },
      columns: { id: true },
    });

    const [current] = await db
      .select({ id: partnerProfiles.id, name: partnerProfiles.fullName })
      .from(bookingAssignments)
      .innerJoin(
        partnerProfiles,
        eq(bookingAssignments.partnerId, partnerProfiles.id)
      )
      .where(
        and(
          eq(bookingAssignments.bookingId, bookingId),
          inArray(bookingAssignments.status, ["assigned", "accepted"])
        )
      )
      .limit(1);

    const [paymentRow] = await db
      .select()
      .from(payments)
      .where(eq(payments.bookingId, bookingId))
      .orderBy(desc(payments.createdAt))
      .limit(1);

    let refundSummary: AdminBookingOutput["refund"] = null;
    if (paymentRow !== undefined) {
      const [gatewayRefund] = await db
        .select()
        .from(refunds)
        .where(eq(refunds.paymentId, paymentRow.id))
        .orderBy(desc(refunds.createdAt))
        .limit(1);
      if (gatewayRefund !== undefined) {
        refundSummary = {
          status: gatewayRefund.status,
          amount: gatewayRefund.amount,
          source: "gateway",
          reason: gatewayRefund.reason,
          processedAt: gatewayRefund.updatedAt,
        };
      }
    }

    if (refundSummary === null) {
      const [walletRefund] = await db
        .select()
        .from(walletTransactions)
        .where(
          and(
            eq(walletTransactions.bookingId, bookingId),
            eq(walletTransactions.source, "refund")
          )
        )
        .orderBy(desc(walletTransactions.createdAt))
        .limit(1);
      if (walletRefund !== undefined) {
        refundSummary = {
          status: "processed",
          amount: walletRefund.amount,
          source: "wallet",
          reason: walletRefund.reason,
          processedAt: walletRefund.createdAt,
        };
      } else {
        const [cancellationRow] = await db
          .select()
          .from(bookingCancellations)
          .where(eq(bookingCancellations.bookingId, bookingId))
          .limit(1);
        if (cancellationRow !== undefined && cancellationRow.refundAmount !== null) {
          refundSummary = {
            status:
              row.bookings.status === BookingStatus.refunded
                ? "processed"
                : "pending",
            amount: cancellationRow.refundAmount,
            source: "cancellation",
            reason: cancellationRow.reason,
            processedAt: cancellationRow.cancelledAt,
          };
        }
      }
    }

    const [earningRow] = await db
      .select()
      .from(partnerEarnings)
      .where(eq(partnerEarnings.bookingId, bookingId))
      .limit(1);

    return {
      ...row.bookings,
      ...(await bookingContext([bookingId])).get(bookingId),
      assignedPartnerName: current?.name ?? null,
      assignedPartnerId: current?.id ?? null,
      hasReview: Boolean(reviewRow),
      customerName: row.users.name,
      customerEmail: row.users.email,
      items: bookingItemRows,
      payment:
        paymentRow === undefined
          ? null
          : {
              status: paymentRow.paymentStatus,
              amount: paymentRow.amount,
              gateway: paymentRow.gateway,
              gatewayTransactionId: paymentRow.gatewayTransactionId,
              paidAt: paymentRow.paidAt,
            },
      refund: refundSummary,
      earningSplit:
        earningRow === undefined
          ? null
          : {
              grossAmount: earningRow.grossAmount,
              partnerShare: earningRow.netAmount,
              franchiseShare: earningRow.franchiseFee,
              royalty: earningRow.platformFee,
              status: earningRow.status,
              availableAt: earningRow.availableAt,
            },
      images: await db
        .select()
        .from(bookingImages)
        .where(eq(bookingImages.bookingId, bookingId))
        .orderBy(asc(bookingImages.createdAt)),
    };
  },

  getStatusHistory: async (
    bookingId: string,
    franchiseId?: string
  ): Promise<BookingStatusHistoryOutput[]> => {
    const booking = await db.query.bookings.findFirst({
      where: { id: bookingId },
    });

    if (
      !booking ||
      (franchiseId !== undefined && booking.franchiseId !== franchiseId)
    ) {
      throw new DatabaseError("Booking not found", "NOT_FOUND", "bookings");
    }

    return await db
      .select()
      .from(bookingStatusHistory)
      .where(eq(bookingStatusHistory.bookingId, bookingId))
      .orderBy(desc(bookingStatusHistory.createdAt));
  },
};
