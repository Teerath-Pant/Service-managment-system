import { createFileRoute } from "@tanstack/react-router";
import { AuditLogsView } from "@/components/audit/audit-logs-view";

export const Route = createFileRoute("/_panel/audit-logs")({
  component: FranchiseAuditLogsPage,
});

function FranchiseAuditLogsPage() {
  return <AuditLogsView />;
}
