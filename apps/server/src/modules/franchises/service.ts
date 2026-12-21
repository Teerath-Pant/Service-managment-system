import { ORPCError } from "@orpc/server";
import { auth, signupContext } from "@repo/auth";
import { db } from "@repo/db";
import type { DbClient } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  addresses,
  bookings,
  franchiseAreas,
  franchises,
  franchiseMembers,
  franchiseServices,
  partnerEarnings,
  partnerPayouts,
  partnerProfiles,
  servicePackages,
  users,
} from "@repo/db/schema";
import type {
  CreateFranchiseParsed,
  FranchiseOutput,
  FranchiseOwnerOutput,
  ListFranchisesParsed,
  PostalCodeImpactInput,
  PostalCodeImpactOutput,
  SitemapFranchiseItem,
  UpdateFranchiseParsed,
  UpdateMyFranchiseParsed,
} from "@repo/schemas/franchise";
import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import {
  BookingStatus,
  FranchiseServiceStatus,
  FranchiseStatus,
  Role,
} from "@repo/shared/enums";
import {
  and,
  asc,
  count,
  countDistinct,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  ne,
  notInArray,
  or,
} from "drizzle-orm";
import type { SQL } from "drizzle-orm";

import { paginate } from "@/utils/pagination";

const normalizePostalCodes = (codes: string[]) => [
  ...new Set(codes.map((c) => c.trim()).filter((c) => c.length > 0)),
];

async function ensurePostalCodesAvailable(
  client: DbClient,
  codes: string[],
  excludeFranchiseId?: string
) {
  if (codes.length === 0) {
    return;
  }

  const conditions: SQL[] = [inArray(franchiseAreas.postalCode, codes)];
  if (excludeFranchiseId !== undefined) {
    conditions.push(ne(franchiseAreas.franchiseId, excludeFranchiseId));
  }

  const taken = await client
    .select({ postalCode: franchiseAreas.postalCode })
    .from(franchiseAreas)
    .where(and(...conditions));

  if (taken.length > 0) {
    const list = taken.map((row) => row.postalCode).join(", ");
    throw new ORPCError("CONFLICT", {
      message: `Postal code(s) already assigned to another franchise: ${list}`,
    });
  }
}

async function hydrateFranchises(
  client: DbClient,
  rows: (typeof franchises.$inferSelect)[]
): Promise<FranchiseOutput[]> {
  if (rows.length === 0) {
    return [];
  }

  const ids = rows.map((row) => row.id);

  const [areaRows, memberRows, partnerCounts, bookingCounts] = await Promise.all(
    [
      client
        .select({
          franchiseId: franchiseAreas.franchiseId,
          postalCode: franchiseAreas.postalCode,
        })
        .from(franchiseAreas)
        .where(inArray(franchiseAreas.franchiseId, ids)),
      client
        .select({
          memberId: franchiseMembers.id,
          franchiseId: franchiseMembers.franchiseId,
          userId: users.id,
          fullName: franchiseMembers.fullName,
          email: users.email,
          phone: franchiseMembers.phone,
          isActive: franchiseMembers.isActive,
        })
        .from(franchiseMembers)
        .innerJoin(users, eq(users.id, franchiseMembers.userId))
        .where(
          and(
            inArray(franchiseMembers.franchiseId, ids),
            eq(users.role, Role.franchise)
          )
        ),
      client
        .select({
          franchiseId: partnerProfiles.franchiseId,
          total: count(),
        })
        .from(partnerProfiles)
        .where(inArray(partnerProfiles.franchiseId, ids))
        .groupBy(partnerProfiles.franchiseId),
      client
        .select({
          franchiseId: bookings.franchiseId,
          total: count(),
        })
        .from(bookings)
        .where(inArray(bookings.franchiseId, ids))
        .groupBy(bookings.franchiseId),
    ]
  );

  const areasMap = new Map<string, string[]>();
  for (const area of areaRows) {
    const existing = areasMap.get(area.franchiseId) ?? [];
    existing.push(area.postalCode);
    areasMap.set(area.franchiseId, existing);
  }

  const ownerMap = new Map<string, FranchiseOwnerOutput>();
  for (const m of memberRows) {
    if (!ownerMap.has(m.franchiseId)) {
      ownerMap.set(m.franchiseId, {
        memberId: m.memberId,
        userId: m.userId,
        fullName: m.fullName,
        email: m.email,
        phone: m.phone,
        isActive: m.isActive,
      });
    }
  }

  const partnerCountMap = new Map(
    partnerCounts.map((row) => [row.franchiseId, row.total])
  );
  const bookingCountMap = new Map(
    bookingCounts.map((row) => [row.franchiseId, row.total])
  );

  return rows.map((row) => ({
    ...row,
    postalCodes: areasMap.get(row.id) ?? [],
    owner: ownerMap.get(row.id) ?? null,
    partnerCount: partnerCountMap.get(row.id) ?? 0,
    bookingCount: bookingCountMap.get(row.id) ?? 0,
  }));
}

async function getByIdOrThrow(
  client: DbClient,
  id: string
): Promise<FranchiseOutput> {
  const [row] = await client
    .select()
    .from(franchises)
    .where(eq(franchises.id, id))
    .limit(1);

  if (!row) {
    throw new DatabaseError("Franchise not found", "NOT_FOUND", "franchises");
  }

  const hydrated = await hydrateFranchises(client, [row]);
  const [item] = hydrated;
  if (!item) {
    throw new DatabaseError("Franchise not found", "NOT_FOUND", "franchises");
  }
  return item;
}

export const FranchiseService = {
  /**
   * What would stop working if these pincodes came off a franchise: customers with a saved
   * address there (they stop seeing the franchise's services) and bookings there that are not
   * finished. Only pincodes the franchise really has are looked at. Partners are not counted:
   * they belong to the franchise, not to a pincode, so none of them leaves.
   */
  postalCodeImpact: async (
    input: PostalCodeImpactInput
  ): Promise<PostalCodeImpactOutput> => {
    const asked = normalizePostalCodes(input.postalCodes);
    if (asked.length === 0) {
      return { items: [] };
    }

    const owned = await db
      .select({ postalCode: franchiseAreas.postalCode })
      .from(franchiseAreas)
      .where(
        and(
          eq(franchiseAreas.franchiseId, input.id),
          inArray(franchiseAreas.postalCode, asked)
        )
      );
    const codes = owned.map((row) => row.postalCode);
    if (codes.length === 0) {
      return { items: [] };
    }

    const [customerRows, bookingRows] = await Promise.all([
      db
        .select({
          postalCode: addresses.postalCode,
          total: countDistinct(addresses.userId),
        })
        .from(addresses)
        .where(
          and(inArray(addresses.postalCode, codes), isNull(addresses.deletedAt))
        )
        .groupBy(addresses.postalCode),
      db
        .select({ postalCode: addresses.postalCode, total: count() })
        .from(bookings)
        .innerJoin(addresses, eq(addresses.id, bookings.addressId))
        .where(
          and(
            eq(bookings.franchiseId, input.id),
            inArray(addresses.postalCode, codes),
            notInArray(bookings.status, [
              BookingStatus.completed,
              BookingStatus.cancelled,
              BookingStatus.refunded,
            ])
          )
        )
        .groupBy(addresses.postalCode),
    ]);

    return {
      items: codes.map((postalCode) => ({
        postalCode,
        customers:
          customerRows.find((row) => row.postalCode === postalCode)?.total ?? 0,
        activeBookings:
          bookingRows.find((row) => row.postalCode === postalCode)?.total ?? 0,
      })),
    };
  },

  /** The postal codes (of those asked) that an ACTIVE franchise covers: the booking's own rule. */
  servedPostalCodes: async (postalCodes: string[]): Promise<{ served: string[] }> => {
    const codes = normalizePostalCodes(postalCodes);
    if (codes.length === 0) {
      return { served: [] };
    }
    const rows = await db
      .selectDistinct({ postalCode: franchiseAreas.postalCode })
      .from(franchiseAreas)
      .innerJoin(franchises, eq(franchises.id, franchiseAreas.franchiseId))
      .where(
        and(
          inArray(franchiseAreas.postalCode, codes),
          eq(franchises.status, FranchiseStatus.active)
        )
      );
    return { served: rows.map((row) => row.postalCode) };
  },

  list: async (
    input: ListFranchisesParsed
  ): Promise<OffsetPaginationResult<FranchiseOutput>> => {
    const conditions: SQL[] = [];

    if (input.status !== undefined) {
      conditions.push(eq(franchises.status, input.status));
    }

    const search = input.search?.trim();
    if (search !== undefined && search.length > 0) {
      const escaped = search.replaceAll(/[\\%_]/gu, String.raw`\$&`);
      const pattern = `%${escaped}%`;
      const searchCond = or(
        ilike(franchises.name, pattern),
        ilike(franchises.city, pattern),
        ilike(franchises.state, pattern),
        ilike(franchises.contactEmail, pattern)
      );
      if (searchCond) {
        conditions.push(searchCond);
      }
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const result = await paginate({
      query: db
        .select()
        .from(franchises)
        .where(where)
        .orderBy(desc(franchises.createdAt))
        .$dynamic(),
      countQuery: db.select({ value: count() }).from(franchises).where(where),
      page: input.page,
      pageSize: input.pageSize,
    });

    const items = await hydrateFranchises(db, result.items);
    return { ...result, items };
  },

  get: async (id: string): Promise<FranchiseOutput> =>
    await getByIdOrThrow(db, id),

  create: async (
    input: CreateFranchiseParsed,
    actorId: string
  ): Promise<FranchiseOutput> => {
    const postalCodes = normalizePostalCodes(input.postalCodes);
    if (postalCodes.length === 0) {
      throw new ORPCError("BAD_REQUEST", {
        message: "At least one postal code is required.",
      });
    }

    await ensurePostalCodesAvailable(db, postalCodes);

    const [existingContact] = await db
      .select({ id: franchises.id })
      .from(franchises)
      .where(eq(franchises.contactEmail, input.contactEmail))
      .limit(1);
    if (existingContact) {
      throw new ORPCError("CONFLICT", {
        message: "This contact email is already used by another franchise.",
      });
    }

    const [existingPhone] = await db
      .select({ id: franchiseMembers.id })
      .from(franchiseMembers)
      .where(eq(franchiseMembers.phone, input.ownerPhone))
      .limit(1);
    if (existingPhone) {
      throw new ORPCError("CONFLICT", {
        message: "Owner phone number is already registered.",
      });
    }

    const normalizedOwnerEmail = input.ownerEmail.trim().toLowerCase();
    const [existingOwnerUser] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedOwnerEmail))
      .limit(1);
    if (existingOwnerUser) {
      throw new ORPCError("CONFLICT", {
        message: "Owner login email is already registered. Use another email.",
      });
    }

    const [existingUserPhone] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.phone, input.ownerPhone))
      .limit(1);
    if (existingUserPhone) {
      throw new ORPCError("CONFLICT", {
        message: "Owner phone number is already used by another account.",
      });
    }

    const { user } = await signupContext.run(
      { kind: "franchise" },
      async () =>
        await auth.api.signUpEmail({
          body: {
            name: input.ownerName,
            email: normalizedOwnerEmail,
            password: input.ownerPassword,
          },
        })
    );

    try {
      const createdId = await db.transaction(async (tx) => {
        await tx
          .update(users)
          .set({
            role: Role.franchise,
            phone: input.ownerPhone,
            isActive: true,
          })
          .where(eq(users.id, user.id));

        const [franchise] = await tx
          .insert(franchises)
          .values({
            name: input.name,
            city: input.city,
            state: input.state,
            contactPhone: input.contactPhone,
            contactEmail: input.contactEmail,
            status: input.status,
            commissionPercentage: input.commissionPercentage,
            partnerSharePercentage: input.partnerSharePercentage ?? null,
          })
          .returning();

        if (!franchise) {
          throw new DatabaseError(
            "Failed to create franchise",
            "INSERT_FAILED",
            "franchises"
          );
        }

        await tx.insert(franchiseAreas).values(
          postalCodes.map((postalCode) => ({
            franchiseId: franchise.id,
            postalCode,
          }))
        );

        await tx.insert(franchiseMembers).values({
          userId: user.id,
          franchiseId: franchise.id,
          fullName: input.ownerName,
          phone: input.ownerPhone,
          designation: "Franchise Owner",
          permissions: [],
          isActive: true,
          createdBy: actorId,
        });

        return franchise.id;
      });

      return await getByIdOrThrow(db, createdId);
    } catch (error) {
      await db.delete(users).where(eq(users.id, user.id));
      throw error;
    }
  },

  update: async (input: UpdateFranchiseParsed): Promise<FranchiseOutput> => {
    const postalCodes =
      input.postalCodes === undefined
        ? undefined
        : normalizePostalCodes(input.postalCodes);

    if (postalCodes !== undefined && postalCodes.length === 0) {
      throw new ORPCError("BAD_REQUEST", {
        message: "At least one postal code is required.",
      });
    }

    await db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(franchises)
        .where(eq(franchises.id, input.id))
        .limit(1);

      if (!existing) {
        throw new DatabaseError(
          "Franchise not found",
          "NOT_FOUND",
          "franchises"
        );
      }

      const updates: Partial<typeof franchises.$inferInsert> = {};
      if (input.name !== undefined) {
        updates.name = input.name;
      }
      if (input.city !== undefined) {
        updates.city = input.city;
      }
      if (input.state !== undefined) {
        updates.state = input.state;
      }
      if (input.contactPhone !== undefined) {
        updates.contactPhone = input.contactPhone;
      }
      if (input.contactEmail !== undefined) {
        updates.contactEmail = input.contactEmail;
      }
      if (input.status !== undefined) {
        updates.status = input.status;
      }
      if (input.commissionPercentage !== undefined) {
        updates.commissionPercentage = input.commissionPercentage;
      }
      if (input.partnerSharePercentage !== undefined) {
        updates.partnerSharePercentage = input.partnerSharePercentage;
      }

      if (Object.keys(updates).length > 0) {
        await tx
          .update(franchises)
          .set(updates)
          .where(eq(franchises.id, input.id));
      }

      if (postalCodes !== undefined) {
        await ensurePostalCodesAvailable(tx, postalCodes, input.id);
        await tx
          .delete(franchiseAreas)
          .where(eq(franchiseAreas.franchiseId, input.id));
        await tx.insert(franchiseAreas).values(
          postalCodes.map((postalCode) => ({
            franchiseId: input.id,
            postalCode,
          }))
        );
      }

      if (
        input.ownerName !== undefined ||
        input.ownerPhone !== undefined ||
        input.ownerIsActive !== undefined
      ) {
        const [ownerMember] = await tx
          .select({
            id: franchiseMembers.id,
            userId: franchiseMembers.userId,
          })
          .from(franchiseMembers)
          .innerJoin(users, eq(users.id, franchiseMembers.userId))
          .where(
            and(
              eq(franchiseMembers.franchiseId, input.id),
              eq(users.role, Role.franchise)
            )
          )
          .limit(1);

        if (ownerMember) {
          const memberUpdates: Partial<typeof franchiseMembers.$inferInsert> =
            {};
          const userUpdates: Partial<typeof users.$inferInsert> = {};

          if (input.ownerName !== undefined) {
            memberUpdates.fullName = input.ownerName;
            userUpdates.name = input.ownerName;
          }
          if (input.ownerPhone !== undefined) {
            memberUpdates.phone = input.ownerPhone;
            userUpdates.phone = input.ownerPhone;
          }
          if (input.ownerIsActive !== undefined) {
            memberUpdates.isActive = input.ownerIsActive;
            userUpdates.isActive = input.ownerIsActive;
          }

          if (Object.keys(memberUpdates).length > 0) {
            await tx
              .update(franchiseMembers)
              .set(memberUpdates)
              .where(eq(franchiseMembers.id, ownerMember.id));
          }
          if (Object.keys(userUpdates).length > 0) {
            await tx
              .update(users)
              .set(userUpdates)
              .where(eq(users.id, ownerMember.userId));
          }
        }
      }
    });

    return await getByIdOrThrow(db, input.id);
  },

  delete: async (id: string): Promise<{ ok: true }> => {
    await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: franchises.id })
        .from(franchises)
        .where(eq(franchises.id, id))
        .limit(1);

      if (!existing) {
        throw new DatabaseError(
          "Franchise not found",
          "NOT_FOUND",
          "franchises"
        );
      }

      const [partnersRow] = await tx
        .select({ value: count() })
        .from(partnerProfiles)
        .where(eq(partnerProfiles.franchiseId, id));
      const [bookingsRow] = await tx
        .select({ value: count() })
        .from(bookings)
        .where(eq(bookings.franchiseId, id));
      const [earningsRow] = await tx
        .select({ value: count() })
        .from(partnerEarnings)
        .where(eq(partnerEarnings.franchiseId, id));
      const [payoutsRow] = await tx
        .select({ value: count() })
        .from(partnerPayouts)
        .where(eq(partnerPayouts.franchiseId, id));

      const refs =
        (partnersRow?.value ?? 0) +
        (bookingsRow?.value ?? 0) +
        (earningsRow?.value ?? 0) +
        (payoutsRow?.value ?? 0);

      if (refs > 0) {
        throw new ORPCError("CONFLICT", {
          message:
            "Cannot delete a franchise linked to partners, bookings, or payouts. Mark it inactive instead.",
        });
      }

      const memberUsers = await tx
        .select({ userId: franchiseMembers.userId })
        .from(franchiseMembers)
        .where(eq(franchiseMembers.franchiseId, id));

      await tx
        .delete(franchiseMembers)
        .where(eq(franchiseMembers.franchiseId, id));
      await tx.delete(franchises).where(eq(franchises.id, id));

      const userIds = memberUsers.map((m) => m.userId);
      if (userIds.length > 0) {
        await tx
          .delete(users)
          .where(
            and(
              inArray(users.id, userIds),
              inArray(users.role, [Role.franchise, Role.staff])
            )
          );
      }
    });

    return { ok: true };
  },

  getMy: async (userId: string): Promise<FranchiseOutput> => {
    const [member] = await db
      .select({
        franchiseId: franchiseMembers.franchiseId,
        isActive: franchiseMembers.isActive,
      })
      .from(franchiseMembers)
      .where(eq(franchiseMembers.userId, userId))
      .limit(1);

    if (!member) {
      throw new DatabaseError(
        "Franchise membership not found",
        "NOT_FOUND",
        "franchiseMembers"
      );
    }

    if (!member.isActive) {
      throw new ORPCError("FORBIDDEN", {
        message: "Your franchise member account is deactivated.",
      });
    }

    return await getByIdOrThrow(db, member.franchiseId);
  },

  updateMy: async (
    userId: string,
    input: UpdateMyFranchiseParsed
  ): Promise<FranchiseOutput> => {
    // Business details only. The pincodes a franchise covers are the admin's to change: they
    // decide which customers and partners belong to it, and an owner could otherwise claim
    // any free pincode or drop ones that already have partners and bookings.
    const franchiseId = await db.transaction(async (tx) => {
      const [member] = await tx
        .select({
          franchiseId: franchiseMembers.franchiseId,
          isActive: franchiseMembers.isActive,
        })
        .from(franchiseMembers)
        .where(eq(franchiseMembers.userId, userId))
        .limit(1);

      if (!member) {
        throw new DatabaseError(
          "Franchise membership not found",
          "NOT_FOUND",
          "franchiseMembers"
        );
      }

      if (!member.isActive) {
        throw new ORPCError("FORBIDDEN", {
          message: "Your account is currently deactivated.",
        });
      }

      const [franchise] = await tx
        .select({ status: franchises.status })
        .from(franchises)
        .where(eq(franchises.id, member.franchiseId))
        .limit(1);

      if (!franchise || franchise.status !== FranchiseStatus.active) {
        throw new ORPCError("FORBIDDEN", {
          message: "Your franchise is suspended or inactive.",
        });
      }

      await tx
        .update(franchises)
        .set({
          name: input.name,
          city: input.city,
          state: input.state,
          contactPhone: input.contactPhone,
          contactEmail: input.contactEmail,
        })
        .where(eq(franchises.id, member.franchiseId));

      return member.franchiseId;
    });

    return await getByIdOrThrow(db, franchiseId);
  },

  /**
   * Public read-only list of active franchises for the HTML sitemap,
   * paired with one active service offered by each franchise.
   */
  sitemap: async (): Promise<SitemapFranchiseItem[]> => {
    const activeFranchises = await db
      .select({
        id: franchises.id,
        name: franchises.name,
        city: franchises.city,
        state: franchises.state,
      })
      .from(franchises)
      .where(eq(franchises.status, FranchiseStatus.active))
      .orderBy(asc(franchises.city), asc(franchises.name));

    if (activeFranchises.length === 0) {
      return [];
    }

    const ids = activeFranchises.map((f) => f.id);

    const [areaRows, ownPackages, overrideRows] = await Promise.all([
      db
        .select({
          franchiseId: franchiseAreas.franchiseId,
          postalCode: franchiseAreas.postalCode,
        })
        .from(franchiseAreas)
        .where(inArray(franchiseAreas.franchiseId, ids))
        .orderBy(asc(franchiseAreas.postalCode)),
      db
        .select({
          franchiseId: servicePackages.franchiseId,
          id: servicePackages.id,
          name: servicePackages.name,
        })
        .from(servicePackages)
        .where(
          and(
            inArray(servicePackages.franchiseId, ids),
            eq(servicePackages.isActive, true)
          )
        )
        .orderBy(asc(servicePackages.name)),
      db
        .select({
          franchiseId: franchiseServices.franchiseId,
          packageId: franchiseServices.packageId,
          status: franchiseServices.status,
          packageName: servicePackages.name,
          isActive: servicePackages.isActive,
        })
        .from(franchiseServices)
        .innerJoin(
          servicePackages,
          eq(servicePackages.id, franchiseServices.packageId)
        )
        .where(inArray(franchiseServices.franchiseId, ids))
        .orderBy(asc(servicePackages.name)),
    ]);

    const postalCodesByFranchise = new Map<string, string[]>();
    for (const row of areaRows) {
      const list = postalCodesByFranchise.get(row.franchiseId) ?? [];
      list.push(row.postalCode);
      postalCodesByFranchise.set(row.franchiseId, list);
    }

    const serviceByFranchise = new Map<string, { id: string; name: string }>();

    // Priority 1: franchise's own active service package.
    for (const pkg of ownPackages) {
      if (pkg.franchiseId !== null && !serviceByFranchise.has(pkg.franchiseId)) {
        serviceByFranchise.set(pkg.franchiseId, { id: pkg.id, name: pkg.name });
      }
    }

    const disabledByFranchise = new Map<string, Set<string>>();
    for (const row of overrideRows) {
      if (row.status === FranchiseServiceStatus.active) {
        // Priority 2: explicitly enabled active service in franchise_services.
        if (row.isActive && !serviceByFranchise.has(row.franchiseId)) {
          serviceByFranchise.set(row.franchiseId, {
            id: row.packageId,
            name: row.packageName,
          });
        }
      } else {
        const disabled = disabledByFranchise.get(row.franchiseId) ?? new Set<string>();
        disabled.add(row.packageId);
        disabledByFranchise.set(row.franchiseId, disabled);
      }
    }

    // Priority 3: fall back to the first active global package not disabled by this franchise.
    const needsFallback = ids.some((id) => !serviceByFranchise.has(id));
    if (needsFallback) {
      const globalPackages = await db
        .select({ id: servicePackages.id, name: servicePackages.name })
        .from(servicePackages)
        .where(
          and(
            isNull(servicePackages.franchiseId),
            eq(servicePackages.isActive, true)
          )
        )
        .orderBy(asc(servicePackages.name));

      for (const id of ids) {
        if (serviceByFranchise.has(id)) {
          continue;
        }
        const disabled = disabledByFranchise.get(id);
        const match = globalPackages.find((pkg) => !disabled?.has(pkg.id));
        if (match !== undefined) {
          serviceByFranchise.set(id, match);
        }
      }
    }

    return activeFranchises.map((f) => ({
      id: f.id,
      name: f.name,
      city: f.city,
      state: f.state,
      postalCodes: postalCodesByFranchise.get(f.id) ?? [],
      service: serviceByFranchise.get(f.id) ?? null,
    }));
  },
};
