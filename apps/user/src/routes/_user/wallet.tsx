import { createFileRoute } from "@tanstack/react-router";
import WalletPage from "@/components/user/wallet-page";

export const Route = createFileRoute("/_user/wallet")({
  component: WalletPage,
});
