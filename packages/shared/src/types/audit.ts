export interface AuditLog {
  actorId: string;
  action: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
}
