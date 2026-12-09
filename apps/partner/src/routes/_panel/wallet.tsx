import { createFileRoute } from "@tanstack/react-router";
import PartnerWalletPage from "@/components/partner/wallet/partner-wallet-page";

export const Route = createFileRoute("/_panel/wallet")({
  component: PartnerWalletPage,
});
