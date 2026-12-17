import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { bookings, coupons } from "@repo/db/schema";
import { Decimal } from "@repo/decimal";
import type {
  CouponOutput,
  CouponValidationOutput,
  CreateCouponParsed,
  ValidateCouponParsed,
} from "@repo/schemas/coupon";
import type { IdInputParsed } from "@repo/schemas/global";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import { BookingStatus } from "@repo/shared/enums";
import {
  and,
  count,
  desc,
  eq,
  inArray,
  isNull,
  ne,
  or,
  sql,
} from "drizzle-orm";

import { paginate } from "@/utils/pagination";

export const CouponService = {
  create: async (
    input: CreateCouponParsed,
    franchiseId?: string
  ): Promise<CouponOutput> => {
    const existing = await db.query.coupons.findFirst({
      where: {
        code: input.code,
      },
    });

    if (existing) {
      throw new ORPCError("CONFLICT", {
        message: `Coupon with code '${input.code}' already exists`,
      });
    }

    const [coupon] = await db
      .insert(coupons)
      .values({
        code: input.code,
        franchiseId: franchiseId ?? null,
        title: input.title,
        discountType: input.discountType,
        discountValue: input.discountValue,
        maxDiscount: input.maxDiscount ?? null,
        minimumOrder: input.minimumOrder ?? "0.00",
        usageLimit: input.usageLimit ?? null,
        startsAt: input.startsAt,
        expiresAt: input.expiresAt,
        isActive: input.isActive,
      })
      .returning();

    if (!coupon) {
      throw new DatabaseError(
        "Failed to create coupon",
        "INSERT_FAILED",
        "coupons"
      );
    }

    return coupon;
  },

  validate: async (
    input: ValidateCouponParsed
  ): Promise<CouponValidationOutput> => {
    const coupon = await db.query.coupons.findFirst({
      where: {
        code: input.code,
      },
    });

    if (!coupon || !coupon.isActive) {
      return {
        valid: false,
        message: "Coupon is invalid or inactive",
      };
    }

    const now = new Date();
    if (coupon.startsAt > now || coupon.expiresAt < now) {
      return {
        valid: false,
        message: "Coupon has expired or is not active yet",
      };
    }

    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      return {
        valid: false,
        message: "Coupon usage limit has been reached",
      };
    }

    const orderAmount = new Decimal(input.orderAmount);
    const minOrder = new Decimal(coupon.minimumOrder);

    if (orderAmount.lessThan(minOrder)) {
      return {
        valid: false,
        message: `Minimum order amount for this coupon is ${minOrder.toFixed(2)}`,
      };
    }

    let discountAmount = new Decimal(0);

    if (coupon.discountType === "fixed") {
      discountAmount = Decimal.min(
        new Decimal(coupon.discountValue),
        orderAmount
      );
    } else {
      const raw = orderAmount.times(
        new Decimal(coupon.discountValue).dividedBy(100)
      );

      discountAmount =
        coupon.maxDiscount === null
          ? raw
          : Decimal.min(raw, new Decimal(coupon.maxDiscount));
    }

    return {
      valid: true,
      couponId: coupon.id,
      discountAmount: discountAmount.toFixed(2),
    };
  },

  list: async (
    input: OffsetPaginationParsed,
    franchiseId?: string
  ): Promise<OffsetPaginationResult<CouponOutput>> => {
    const { page, pageSize } = input;
    const where =
      franchiseId === undefined
        ? undefined
        : or(isNull(coupons.franchiseId), eq(coupons.franchiseId, franchiseId));

    const result = await paginate({
      query: db.select().from(coupons).where(where).orderBy(desc(coupons.createdAt)),
      countQuery: db.select({ value: count() }).from(coupons).where(where),
      page,
      pageSize,
    });

    const couponIds = result.items.map((c) => c.id);
    if (couponIds.length === 0) {
      return result;
    }

    const discountRows = await db
      .select({
        couponId: bookings.couponId,
        totalDiscount: sql<string>`COALESCE(SUM(${bookings.discountAmount}), '0.00')`,
      })
      .from(bookings)
      .where(
        and(
          inArray(bookings.couponId, couponIds),
          ne(bookings.status, BookingStatus.cancelled),
          franchiseId === undefined
            ? undefined
            : eq(bookings.franchiseId, franchiseId)
        )
      )
      .groupBy(bookings.couponId);

    const discountMap = new Map<string, string>();
    for (const r of discountRows) {
      if (r.couponId !== null) {
        discountMap.set(r.couponId, r.totalDiscount);
      }
    }

    return {
      ...result,
      items: result.items.map((c) => ({
        ...c,
        totalDiscountGranted: discountMap.get(c.id) ?? "0.00",
      })),
    };
  },

  deactivate: async (
    input: IdInputParsed,
    franchiseId?: string
  ): Promise<CouponOutput> => {
    const [coupon] = await db
      .update(coupons)
      .set({ isActive: false })
      .where(
        and(
          eq(coupons.id, input.id),
          franchiseId === undefined ? undefined : eq(coupons.franchiseId, franchiseId)
        )
      )
      .returning();

    if (!coupon) {
      throw new DatabaseError("Coupon not found", "NOT_FOUND", "coupons");
    }

    return coupon;
  },
};
