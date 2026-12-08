import DocumentsSection from "@/components/partner/profile/documents-section";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_panel/kyc")({
  component: RouteComponent,
});

function RouteComponent() {
  return <DocumentsSection />;
}
