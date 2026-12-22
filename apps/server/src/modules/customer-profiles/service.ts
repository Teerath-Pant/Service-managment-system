import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  addresses,
  bookings,
  customerProfiles,
  franchiseAreas,
  users,
} from "@repo/db/schema";
import type {
  UpdateCustomerProfileParsed,
  CustomerProfileOutput,
  CustomerProfileListOutput,
} from "@repo/schemas/customer-profile";
import type {
  OffsetPaginationParsed,
  OffsetPaginationResult,
} from "@repo/schemas/pagination";
import { Role } from "@repo/shared/enums";
import { and, count, desc, eq, inArray, or, sql } from "drizzle-orm";

import { imageUploader } from "@/utils/image-uploader";
import { paginate } from "@/utils/pagination";

export const CustomerProfileService = {
  update: async (
    input: UpdateCustomerProfileParsed,
    userId: string
  ): Promise<CustomerProfileOutput> => {
    const { id, name, phone, image, gender, dob, defaultAddressId } = input;

    let imageUrl: string | null | undefined = undefined;
    if (image !== undefined) {
      if (image !== null && image !== "") {
        const uploaded = await imageUploader.public(image, "avatars");
        imageUrl = uploaded.url;
      } else {
        imageUrl = null;
      }
    }

    return await db.transaction(async (tx) => {
      const userUpdates: Record<string, unknown> = {};
      if (name !== undefined) {
        userUpdates.name = name;
      }
      if (phone !== undefined) {
        userUpdates.phone = phone;
      }
      if (imageUrl !== undefined) {
        userUpdates.image = imageUrl;
      }

      if (Object.keys(userUpdates).length > 0) {
        await tx.update(users).set(userUpdates).where(eq(users.id, userId));
      }

      const profileUpdates: Record<string, unknown> = {};
      if (gender !== undefined) {
        profileUpdates.gender = gender;
      }
      if (dob !== undefined) {
        profileUpdates.dob = dob;
      }
      if (defaultAddressId !== undefined) {
        profileUpdates.defaultAddressId = defaultAddressId;
      }

      if (Object.keys(profileUpdates).length > 0) {
        await tx
          .update(customerProfiles)
          .set(profileUpdates)
          .where(
            and(
              eq(customerProfiles.id, id),
              eq(customerProfiles.userId, userId)
            )
          );
      }

      const [row] = await tx
        .select({
          id: customerProfiles.id,
          createdAt: customerProfiles.createdAt,
          updatedAt: customerProfiles.updatedAt,
          userId: customerProfiles.userId,
          gender: customerProfiles.gender,
          dob: customerProfiles.dob,
          defaultAddressId: customerProfiles.defaultAddressId,
          name: users.name,
          email: users.email,
          phone: users.phone,
          image: users.image,
        })
        .from(customerProfiles)
        .innerJoin(users, eq(customerProfiles.userId, users.id))
        .where(
          and(eq(customerProfiles.id, id), eq(customerProfiles.userId, userId))
        )
        .limit(1);

      if (!row) {
        throw new DatabaseError(
          "Failed to update customer profile",
          "NOT_FOUND",
          "customerProfile"
        );
      }

      return row;
    });
  },

  getMy: async (userId: string): Promise<CustomerProfileOutput> => {
    const [row] = await db
      .select({
        id: customerProfiles.id,
        createdAt: customerProfiles.createdAt,
        updatedAt: customerProfiles.updatedAt,
        userId: customerProfiles.userId,
        gender: customerProfiles.gender,
        dob: customerProfiles.dob,
        defaultAddressId: customerProfiles.defaultAddressId,
        name: users.name,
        email: users.email,
        phone: users.phone,
        image: users.image,
      })
      .from(customerProfiles)
      .innerJoin(users, eq(customerProfiles.userId, users.id))
      .where(eq(customerProfiles.userId, userId))
      .limit(1);

    if (!row) {
      throw new DatabaseError(
        "Failed to get customer profile",
        "NOT_FOUND",
        "customerProfile"
      );
    }

    return row;
  },

  // Admin / Franchise / Staff
  listAll: async (
    input: OffsetPaginationParsed,
    franchiseId?: string
  ): Promise<OffsetPaginationResult<CustomerProfileListOutput>> => {
    const { page, pageSize } = input;

    const where =
      franchiseId === undefined
        ? eq(users.role, Role.customer)
        : and(
            eq(users.role, Role.customer),
            or(
              inArray(
                customerProfiles.userId,
                db
                  .select({ id: bookings.customerId })
                  .from(bookings)
                  .where(eq(bookings.franchiseId, franchiseId))
              ),
              inArray(
                customerProfiles.defaultAddressId,
                db
                  .select({ id: addresses.id })
                  .from(addresses)
                  .innerJoin(
                    franchiseAreas,
                    eq(franchiseAreas.postalCode, addresses.postalCode)
                  )
                  .where(eq(franchiseAreas.franchiseId, franchiseId))
              )
            )
          );

    return await paginate({
      query: db
        .select({
          id: customerProfiles.id,
          createdAt: customerProfiles.createdAt,
          updatedAt: customerProfiles.updatedAt,
          userId: customerProfiles.userId,
          gender: customerProfiles.gender,
          dob: customerProfiles.dob,
          defaultAddressId: customerProfiles.defaultAddressId,
          name: users.name,
          email: users.email,
          // Same rule the catalog uses: the default address (else the newest), then the
          // franchise that serves its pincode.
          franchiseName: sql<string | null>`(
            select f.name
            from (
              select a.postal_code
              from addresses a
              where a.user_id = ${users.id} and a.deleted_at is null
              order by a.is_default desc, a.created_at desc
              limit 1
            ) top
            join franchise_areas fa on fa.postal_code = top.postal_code
            join franchises f on f.id = fa.franchise_id
          )`,
        })
        .from(customerProfiles)
        .innerJoin(users, eq(customerProfiles.userId, users.id))
        .where(where)
        .orderBy(desc(customerProfiles.createdAt)),
      countQuery: db
        .select({ value: count() })
        .from(customerProfiles)
        .innerJoin(users, eq(customerProfiles.userId, users.id))
        .where(where),
      page,
      pageSize,
    });
  },
};
