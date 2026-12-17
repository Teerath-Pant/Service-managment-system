import { z } from "zod";

export const auditLogOutputSchema = z.object({
  id: z.uuid(),
  userId: z.uuid().nullable(),
  franchiseId: z.uuid().nullable().optional(),
  actorName: z.string().nullable(),
  actorEmail: z.string().nullable(),
  actorRole: z.string().nullable().optional(),
  action: z.string(),
  entityType: z.string(),
  entityId: z.uuid().nullable(),
  metadata: z.record(z.string(), z.unknown()).nullable(),
  createdAt: z.date(),
});

export const listAuditLogsSchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
  entityType: z.string().optional(),
  entityId: z.uuid().optional(),
  userId: z.uuid().optional(),
  franchiseId: z.uuid().optional(),
});

export type AuditLogOutput = z.output<typeof auditLogOutputSchema>;
