import { ORPCError } from "@orpc/server";
import { auth, signupContext } from "@repo/auth";
import { db } from "@repo/db";
import type { DbClient } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import {
  auditLogs,
  franchises,
  franchiseMembers,
  sessions,
  supportMessages,
  users,
} from "@repo/db/schema";
import type {
  CreateFranchiseStaffParsed,
  FranchiseStaffOutput,
  ListFranchiseStaffParsed,
  StaffContextOutput,
  UpdateFranchiseStaffParsed,
} from "@repo/schemas/franchise-staff";
import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import { FranchiseStatus, Role } from "@repo/shared/enums";
import { and, count, desc, eq, ilike, inArray, ne, or, sql } from "drizzle-orm";
import type { SQL } from "drizzle-orm";

import { paginate } from "@/utils/pagination";

async function lastActiveMapFor(userIds: string[]): Promise<Map<string, Date>> {
  const map = new Map<string, Date>();
  if (userIds.length === 0) {
    return map;
  }

  const [sessionRows, auditRows] = await Promise.all([
    db
      .select({
        userId: sessions.userId,
        lastAt: sql<Date>`MAX(${sessions.updatedAt})`,
      })
      .from(sessions)
      .where(inArray(sessions.userId, userIds))
      .groupBy(sessions.userId),
    db
      .select({
        userId: auditLogs.userId,
        lastAt: sql<Date>`MAX(${auditLogs.createdAt})`,
      })
      .from(auditLogs)
      .where(inArray(auditLogs.userId, userIds))
      .groupBy(auditLogs.userId),
  ]);

  const mergeDate = (userId: string, raw: Date | string | null | undefined) => {
    if (raw === null || raw === undefined) {
      return;
    }
    const dt = raw instanceof Date ? raw : new Date(raw);
    const prev = map.get(userId);
    if (prev === undefined || dt.getTime() > prev.getTime()) {
      map.set(userId, dt);
    }
  };

  for (const row of sessionRows) {
    mergeDate(row.userId, row.lastAt);
  }
  for (const row of auditRows) {
    if (row.userId !== null) {
      mergeDate(row.userId, row.lastAt);
    }
  }

  return map;
}

async function resolveOwnerFranchise(userId: string) {
  const [row] = await db
    .select({
      franchiseId: franchiseMembers.franchiseId,
      isActive: franchiseMembers.isActive,
      franchiseStatus: franchises.status,
    })
    .from(franchiseMembers)
    .innerJoin(franchises, eq(franchises.id, franchiseMembers.franchiseId))
    .where(eq(franchiseMembers.userId, userId))
    .limit(1);

  if (!row) {
    throw new DatabaseError(
      "Franchise membership not found",
      "NOT_FOUND",
      "franchiseMembers"
    );
  }

  if (!row.isActive) {
    throw new ORPCError("FORBIDDEN", {
      message: "Your franchise owner account is deactivated.",
    });
  }

  if (row.franchiseStatus !== FranchiseStatus.active) {
    throw new ORPCError("FORBIDDEN", {
      message: "Your franchise is currently suspended or inactive.",
    });
  }

  return row.franchiseId;
}

async function getStaffRowOrThrow(
  client: DbClient,
  memberId: string,
  franchiseId: string
): Promise<FranchiseStaffOutput> {
  const [row] = await client
    .select({
      id: franchiseMembers.id,
      userId: franchiseMembers.userId,
      franchiseId: franchiseMembers.franchiseId,
      fullName: franchiseMembers.fullName,
      email: users.email,
      phone: franchiseMembers.phone,
      designation: franchiseMembers.designation,
      permissions: franchiseMembers.permissions,
      isActive: franchiseMembers.isActive,
      createdAt: franchiseMembers.createdAt,
      updatedAt: franchiseMembers.updatedAt,
    })
    .from(franchiseMembers)
    .innerJoin(users, eq(users.id, franchiseMembers.userId))
    .where(
      and(
        eq(franchiseMembers.id, memberId),
        eq(franchiseMembers.franchiseId, franchiseId),
        eq(users.role, Role.staff)
      )
    )
    .limit(1);

  if (!row) {
    throw new DatabaseError(
      "Staff member not found",
      "NOT_FOUND",
      "franchiseMembers"
    );
  }

  return row;
}

export const FranchiseStaffService = {
  list: async (
    ownerUserId: string,
    input: ListFranchiseStaffParsed
  ): Promise<OffsetPaginationResult<FranchiseStaffOutput>> => {
    const franchiseId = await resolveOwnerFranchise(ownerUserId);

    const conditions: SQL[] = [
      eq(franchiseMembers.franchiseId, franchiseId),
      eq(users.role, Role.staff),
    ];

    if (input.isActive !== undefined) {
      conditions.push(eq(franchiseMembers.isActive, input.isActive));
    }

    const search = input.search?.trim();
    if (search !== undefined && search.length > 0) {
      const escaped = search.replaceAll(/[\\%_]/gu, String.raw`\$&`);
      const pattern = `%${escaped}%`;
      const searchCond = or(
        ilike(franchiseMembers.fullName, pattern),
        ilike(franchiseMembers.phone, pattern),
        ilike(users.email, pattern),
        ilike(franchiseMembers.designation, pattern)
      );
      if (searchCond) {
        conditions.push(searchCond);
      }
    }

    const where = and(...conditions);

    const result = await paginate({
      query: db
        .select({
          id: franchiseMembers.id,
          userId: franchiseMembers.userId,
          franchiseId: franchiseMembers.franchiseId,
          fullName: franchiseMembers.fullName,
          email: users.email,
          phone: franchiseMembers.phone,
          designation: franchiseMembers.designation,
          permissions: franchiseMembers.permissions,
          isActive: franchiseMembers.isActive,
          createdAt: franchiseMembers.createdAt,
          updatedAt: franchiseMembers.updatedAt,
        })
        .from(franchiseMembers)
        .innerJoin(users, eq(users.id, franchiseMembers.userId))
        .where(where)
        .orderBy(desc(franchiseMembers.createdAt))
        .$dynamic(),
      countQuery: db
        .select({ value: count() })
        .from(franchiseMembers)
        .innerJoin(users, eq(users.id, franchiseMembers.userId))
        .where(where),
      page: input.page,
      pageSize: input.pageSize,
    });

    const activeMap = await lastActiveMapFor(
      result.items.map((item) => item.userId)
    );

    return {
      ...result,
      items: result.items.map((item) => ({
        ...item,
        lastActiveAt: activeMap.get(item.userId) ?? null,
      })),
    };
  },

  create: async (
    ownerUserId: string,
    input: CreateFranchiseStaffParsed
  ): Promise<FranchiseStaffOutput> => {
    const franchiseId = await resolveOwnerFranchise(ownerUserId);
    const normalizedEmail = input.email.trim().toLowerCase();
    const permissions = [...new Set(input.permissions)];

    const [existingMemberPhone] = await db
      .select({ id: franchiseMembers.id })
      .from(franchiseMembers)
      .where(eq(franchiseMembers.phone, input.phone))
      .limit(1);
    if (existingMemberPhone) {
      throw new ORPCError("CONFLICT", {
        message: "Phone number is already assigned to another member.",
      });
    }

    const [existingUserEmail] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);
    if (existingUserEmail) {
      throw new ORPCError("CONFLICT", {
        message: "This email is already registered. Use another email.",
      });
    }

    const [existingUserPhone] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.phone, input.phone))
      .limit(1);
    if (existingUserPhone) {
      throw new ORPCError("CONFLICT", {
        message: "Phone number is already used by another account.",
      });
    }

    const { user } = await signupContext.run(
      { kind: "staff" },
      async () =>
        await auth.api.signUpEmail({
          body: {
            name: input.fullName,
            email: normalizedEmail,
            password: input.password,
          },
        })
    );

    try {
      const memberId = await db.transaction(async (tx) => {
        await tx
          .update(users)
          .set({
            role: Role.staff,
            phone: input.phone,
            isActive: input.isActive,
          })
          .where(eq(users.id, user.id));

        const [member] = await tx
          .insert(franchiseMembers)
          .values({
            userId: user.id,
            franchiseId,
            fullName: input.fullName,
            phone: input.phone,
            designation:
              input.designation !== undefined &&
              input.designation !== null &&
              input.designation.trim() !== ""
                ? input.designation.trim()
                : null,
            permissions,
            isActive: input.isActive,
            createdBy: ownerUserId,
          })
          .returning();

        if (!member) {
          throw new DatabaseError(
            "Failed to create staff member",
            "INSERT_FAILED",
            "franchiseMembers"
          );
        }

        return member.id;
      });

      return await getStaffRowOrThrow(db, memberId, franchiseId);
    } catch (error) {
      await db.delete(users).where(eq(users.id, user.id));
      throw error;
    }
  },

  update: async (
    ownerUserId: string,
    input: UpdateFranchiseStaffParsed
  ): Promise<FranchiseStaffOutput> => {
    const franchiseId = await resolveOwnerFranchise(ownerUserId);

    await db.transaction(async (tx) => {
      const existing = await getStaffRowOrThrow(tx, input.id, franchiseId);

      if (input.phone !== undefined && input.phone !== existing.phone) {
        const [dupMemberPhone] = await tx
          .select({ id: franchiseMembers.id })
          .from(franchiseMembers)
          .where(
            and(
              eq(franchiseMembers.phone, input.phone),
              ne(franchiseMembers.id, existing.id)
            )
          )
          .limit(1);
        if (dupMemberPhone) {
          throw new ORPCError("CONFLICT", {
            message: "Phone number is already assigned to another member.",
          });
        }
      }

      const memberUpdates: Partial<typeof franchiseMembers.$inferInsert> = {};
      const userUpdates: Partial<typeof users.$inferInsert> = {};

      if (input.fullName !== undefined) {
        memberUpdates.fullName = input.fullName;
        userUpdates.name = input.fullName;
      }
      if (input.phone !== undefined) {
        memberUpdates.phone = input.phone;
        userUpdates.phone = input.phone;
      }
      if (input.designation !== undefined) {
        memberUpdates.designation =
          input.designation !== null && input.designation.trim() !== ""
            ? input.designation.trim()
            : null;
      }
      if (input.permissions !== undefined) {
        memberUpdates.permissions = [...new Set(input.permissions)];
      }
      if (input.isActive !== undefined) {
        memberUpdates.isActive = input.isActive;
        userUpdates.isActive = input.isActive;
      }

      if (Object.keys(memberUpdates).length > 0) {
        await tx
          .update(franchiseMembers)
          .set(memberUpdates)
          .where(eq(franchiseMembers.id, existing.id));
      }
      if (Object.keys(userUpdates).length > 0) {
        await tx
          .update(users)
          .set(userUpdates)
          .where(eq(users.id, existing.userId));
      }
    });

    return await getStaffRowOrThrow(db, input.id, franchiseId);
  },

  delete: async (
    ownerUserId: string,
    memberId: string
  ): Promise<{ ok: true }> => {
    const franchiseId = await resolveOwnerFranchise(ownerUserId);

    await db.transaction(async (tx) => {
      const existing = await getStaffRowOrThrow(tx, memberId, franchiseId);

      const [msgRow] = await tx
        .select({ value: count() })
        .from(supportMessages)
        .where(eq(supportMessages.senderId, existing.userId));

      if ((msgRow?.value ?? 0) > 0) {
        throw new ORPCError("CONFLICT", {
          message:
            "Cannot delete staff member with support message history. Deactivate them instead.",
        });
      }

      await tx
        .delete(franchiseMembers)
        .where(eq(franchiseMembers.id, existing.id));
      await tx.delete(users).where(eq(users.id, existing.userId));
    });

    return { ok: true };
  },

  getStaffMe: async (userId: string): Promise<StaffContextOutput> => {
    const [row] = await db
      .select({
        memberId: franchiseMembers.id,
        userId: franchiseMembers.userId,
        franchiseId: franchiseMembers.franchiseId,
        franchiseName: franchises.name,
        franchiseCity: franchises.city,
        franchiseState: franchises.state,
        franchiseStatus: franchises.status,
        fullName: franchiseMembers.fullName,
        email: users.email,
        phone: franchiseMembers.phone,
        designation: franchiseMembers.designation,
        permissions: franchiseMembers.permissions,
        isActive: franchiseMembers.isActive,
      })
      .from(franchiseMembers)
      .innerJoin(users, eq(users.id, franchiseMembers.userId))
      .innerJoin(franchises, eq(franchises.id, franchiseMembers.franchiseId))
      .where(
        and(eq(franchiseMembers.userId, userId), eq(users.role, Role.staff))
      )
      .limit(1);

    if (!row) {
      throw new DatabaseError(
        "Staff profile not found",
        "NOT_FOUND",
        "franchiseMembers"
      );
    }

    if (!row.isActive) {
      throw new ORPCError("FORBIDDEN", {
        message: "Your staff account is currently deactivated.",
      });
    }

    if (row.franchiseStatus !== FranchiseStatus.active) {
      throw new ORPCError("FORBIDDEN", {
        message: "Your franchise is currently suspended or inactive.",
      });
    }

    return row;
  },
};
