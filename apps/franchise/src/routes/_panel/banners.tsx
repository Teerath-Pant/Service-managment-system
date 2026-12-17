import { createFileRoute } from "@tanstack/react-router";
import { FranchiseBannersView } from "@/components/banners/banners-view";

export const Route = createFileRoute("/_panel/banners")({
  component: FranchiseBannersPage,
});

function FranchiseBannersPage() {
  return <FranchiseBannersView />;
}
