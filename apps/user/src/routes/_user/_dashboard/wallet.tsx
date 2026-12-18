import { createFileRoute } from "@tanstack/react-router";
import WalletPage from "@/components/user/wallet-page";

export const Route = createFileRoute("/_user/_dashboard/wallet")({
  head: () => ({ meta: [{ title: "My Wallet | OdyNow" }] }),
  component: WalletPage,
});
