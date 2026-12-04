import { o } from "@/rpc";
import { adminProcedure } from "@/rpc/procedures";

import { AuditService } from "./service";

export const auditRouter = o.audit.router({
  list: adminProcedure.audit.list.handler(
    async ({ input }) => await AuditService.list(input)
  ),
});
