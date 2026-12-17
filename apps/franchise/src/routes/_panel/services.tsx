import { createFileRoute } from "@tanstack/react-router";
import { ServicesView } from "@/components/services/services-view";

export const Route = createFileRoute("/_panel/services")({
  component: ServicesView,
});
