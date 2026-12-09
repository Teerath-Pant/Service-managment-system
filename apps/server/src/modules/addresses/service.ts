import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { addresses, customerProfiles } from "@repo/db/schema";
import type {
  CreateAddressParsed,
  UpdateAddressParsed,
  AddressOutput,
} from "@repo/schemas/address";
import type { IdInputParsed } from "@repo/schemas/global";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import { and, desc, eq, count, isNull, ne } from "drizzle-orm";

import { paginate } from "@/utils/pagination";

export const AddressService = {
  create: async (
    input: CreateAddressParsed,
    userId: string
  ): Promise<AddressOutput> => {
    if (input.isDefault) {
      return await db.transaction(async (tx) => {
        await tx
          .update(addresses)
          .set({ isDefault: false })
          .where(
            and(eq(addresses.userId, userId), eq(addresses.isDefault, true))
          );

        const [address] = await tx
          .insert(addresses)
          .values({
            ...input,
            userId,
          })
          .returning();

        if (!address) {
          throw new DatabaseError(
            "Failed to create address",
            "INSERT_FAILED",
            "address"
          );
        }

        await tx
          .update(customerProfiles)
          .set({
            defaultAddressId: address.id,
          })
          .where(eq(customerProfiles.userId, userId));

        return address;
      });
    }

    const [address] = await db
      .insert(addresses)
      .values({
        ...input,
        userId,
      })
      .returning();

    if (!address) {
      throw new DatabaseError(
        "Failed to create address",
        "INSERT_FAILED",
        "address"
      );
    }

    return address;
  },

  update: async (
    input: UpdateAddressParsed,
    userId: string
  ): Promise<AddressOutput> => {
    const { id, ...rest } = input;

    if (rest.isDefault !== undefined) {
      return await db.transaction(async (tx) => {
        await tx
          .update(addresses)
          .set({ isDefault: false })
          .where(
            and(eq(addresses.userId, userId), eq(addresses.isDefault, true))
          );

        const [updated] = await tx
          .update(addresses)
          .set(rest)
          .where(
            and(
              eq(addresses.id, id),
              eq(addresses.userId, userId),
              isNull(addresses.deletedAt)
            )
          )
          .returning();

        if (!updated) {
          throw new DatabaseError(
            "Failed to update address",
            "NOT_FOUND",
            "address"
          );
        }

        return updated;
      });
    }

    const [updated] = await db
      .update(addresses)
      .set(rest)
      .where(
        and(
          eq(addresses.id, id),
          eq(addresses.userId, userId),
          isNull(addresses.deletedAt)
        )
      )
      .returning();

    if (!updated) {
      throw new DatabaseError(
        "Failed to update address",
        "NOT_FOUND",
        "address"
      );
    }

    return updated;
  },

  list: async (
    input: OffsetPaginationParsed,
    userId: string
  ): Promise<OffsetPaginationResult<AddressOutput>> => {
    const { page, pageSize } = input;

    const where = and(eq(addresses.userId, userId), isNull(addresses.deletedAt));

    return await paginate({
      query: db
        .select()
        .from(addresses)
        .where(where)
        .orderBy(desc(addresses.createdAt)),
      countQuery: db.select({ value: count() }).from(addresses).where(where),
      page,
      pageSize,
    });
  },

  get: async (input: IdInputParsed, userId: string): Promise<AddressOutput> => {
    const { id } = input;

    const address = await db.query.addresses.findFirst({
      where: { id, userId, deletedAt: { isNull: true } },
    });

    if (!address) {
      throw new DatabaseError("Failed to get address", "NOT_FOUND", "address");
    }

    return address;
  },

  // The row stays for old bookings. If it was the default, the newest
  // remaining address takes over.
  remove: async (input: IdInputParsed, userId: string) =>
    await db.transaction(async (tx) => {
      const [removed] = await tx
        .update(addresses)
        .set({ deletedAt: new Date(), isDefault: false })
        .where(
          and(
            eq(addresses.id, input.id),
            eq(addresses.userId, userId),
            isNull(addresses.deletedAt)
          )
        )
        .returning();

      if (!removed) {
        throw new DatabaseError("Address not found", "NOT_FOUND", "address");
      }

      const [next] = await tx
        .select({ id: addresses.id })
        .from(addresses)
        .where(
          and(
            eq(addresses.userId, userId),
            isNull(addresses.deletedAt),
            ne(addresses.id, removed.id)
          )
        )
        .orderBy(desc(addresses.createdAt))
        .limit(1);

      const [stillDefault] = await tx
        .select({ id: addresses.id })
        .from(addresses)
        .where(
          and(
            eq(addresses.userId, userId),
            eq(addresses.isDefault, true),
            isNull(addresses.deletedAt)
          )
        )
        .limit(1);

      if (!stillDefault && next) {
        await tx
          .update(addresses)
          .set({ isDefault: true })
          .where(eq(addresses.id, next.id));
      }
      if (!stillDefault) {
        await tx
          .update(customerProfiles)
          .set({ defaultAddressId: next?.id ?? null })
          .where(eq(customerProfiles.userId, userId));
      }

      return { ok: true as const };
    }),
};
