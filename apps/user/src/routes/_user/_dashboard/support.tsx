import { createFileRoute } from "@tanstack/react-router";
import SupportPage from "@/components/user/support-page";

export const Route = createFileRoute("/_user/_dashboard/support")({
  head: () => ({ meta: [{ title: "Support | OdyNow" }] }),
  component: SupportPage,
});
