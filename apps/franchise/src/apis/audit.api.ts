import { rpc } from "@shared/lib/rpc";

export const franchiseAuditQueries = {
  list: (input: {
    page: number;
    pageSize: number;
    entityType?: string;
    userId?: string;
  }) => rpc.audit.list.queryOptions({ input }),
};
