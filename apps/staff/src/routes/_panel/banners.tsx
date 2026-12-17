import { createFileRoute } from "@tanstack/react-router";
import BannersManager from "@/components/staff/banners-manager";

export const Route = createFileRoute("/_panel/banners")({
  component: BannersPage,
});

function BannersPage() {
  return <BannersManager />;
}
