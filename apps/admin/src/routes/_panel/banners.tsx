import { createFileRoute } from "@tanstack/react-router";
import BannersManager from "@/components/admin/banners/banners-manager";

export const Route = createFileRoute("/_panel/banners")({
  component: BannersManager,
});
