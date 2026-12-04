import { oc } from "@orpc/contract";
import {
  auditLogOutputSchema,
  listAuditLogsSchema,
} from "@repo/schemas/audit-log";
import { offsetPaginationOutputSchema } from "@repo/schemas/pagination";

export const auditContract = {
  list: oc
    .input(listAuditLogsSchema)
    .output(offsetPaginationOutputSchema(auditLogOutputSchema)),
};
