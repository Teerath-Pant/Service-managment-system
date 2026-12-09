import { createFileRoute } from "@tanstack/react-router";
import AdminWalletPage from "@/components/admin/wallet/admin-wallet-page";

export const Route = createFileRoute("/_panel/wallet")({
  component: AdminWalletPage,
});
