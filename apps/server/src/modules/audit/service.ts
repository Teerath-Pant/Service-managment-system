import { db } from "@repo/db";
import { auditLogs, users } from "@repo/db/schema";
import type { AuditLogOutput } from "@repo/schemas/audit-log";
import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import { and, count, desc, eq } from "drizzle-orm";

import { logger } from "@/lib/logger";
import { paginate } from "@/utils/pagination";

type RecordArgs = {
  actorId: string;
  franchiseId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown> | null;
};

// Keep the log small and free of uploads/secrets: drop long strings (base64 images).
const scrub = (value: unknown): unknown => {
  if (typeof value === "string") {
    return value.length > 300 ? "[omitted]" : value;
  }
  if (Array.isArray(value)) {
    return value.map(scrub);
  }
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, scrub(v)])
    );
  }
  return value;
};

export const AuditService = {
  /** Never throws: an audit write must not fail the admin's action. */
  record: async ({
    actorId,
    franchiseId,
    action,
    entityType,
    entityId,
    metadata,
  }: RecordArgs): Promise<void> => {
    try {
      await db.insert(auditLogs).values({
        userId: actorId,
        franchiseId: franchiseId ?? null,
        action,
        entityType,
        entityId: entityId ?? null,
        metadata:
          metadata === undefined || metadata === null
            ? null
            : Object.fromEntries(
                Object.entries(metadata).map(([k, v]) => [k, scrub(v)])
              ),
      });
    } catch (error) {
      logger.error({ error, action, entityType }, "audit log write failed");
    }
  },

  scrub,

  list: async (input: {
    page: number;
    pageSize: number;
    entityType?: string;
    entityId?: string;
    userId?: string;
    franchiseId?: string;
  }): Promise<OffsetPaginationResult<AuditLogOutput>> => {
    const { page, pageSize, entityType, entityId, userId, franchiseId } =
      input;

    const filters = [];
    if (entityType !== undefined) {
      filters.push(eq(auditLogs.entityType, entityType));
    }
    if (entityId !== undefined) {
      filters.push(eq(auditLogs.entityId, entityId));
    }
    if (userId !== undefined) {
      filters.push(eq(auditLogs.userId, userId));
    }
    if (franchiseId !== undefined) {
      filters.push(eq(auditLogs.franchiseId, franchiseId));
    }
    const where = filters.length > 0 ? and(...filters) : undefined;

    return await paginate({
      query: db
        .select({
          id: auditLogs.id,
          userId: auditLogs.userId,
          franchiseId: auditLogs.franchiseId,
          actorName: users.name,
          actorEmail: users.email,
          actorRole: users.role,
          action: auditLogs.action,
          entityType: auditLogs.entityType,
          entityId: auditLogs.entityId,
          metadata: auditLogs.metadata,
          createdAt: auditLogs.createdAt,
        })
        .from(auditLogs)
        .leftJoin(users, eq(users.id, auditLogs.userId))
        .where(where)
        .orderBy(desc(auditLogs.createdAt)),
      countQuery: db.select({ value: count() }).from(auditLogs).where(where),
      page,
      pageSize,
    });
  },
};
