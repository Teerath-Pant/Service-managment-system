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
import { and, desc, eq, count } from "drizzle-orm";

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
          .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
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
      .where(and(eq(addresses.id, id), eq(addresses.userId, userId)))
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

    const where = eq(addresses.userId, userId);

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
      where: { id, userId },
    });

    if (!address) {
      throw new DatabaseError("Failed to get address", "NOT_FOUND", "address");
    }

    return address;
  },
};
