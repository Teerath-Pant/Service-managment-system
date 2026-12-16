import type { rpc } from "@shared/lib/rpc";
import type { QueryClient } from "@tanstack/react-query";
import { Outlet, createRootRouteWithContext } from "@tanstack/react-router";
import { Toaster } from "sonner";
import "../index.css";

export interface StaffRouterContext {
  rpc: typeof rpc;
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<StaffRouterContext>()({
  component: RootComponent,
  head: () => ({
    meta: [
      { title: "PremiumServe Staff" },
      {
        name: "description",
        content: "PremiumServe Staff Operations Panel",
      },
    ],
    links: [{ rel: "icon", href: "/favicon.ico" }],
  }),
});

function RootComponent() {
  return (
    <>
      <Outlet />
      <Toaster richColors position="top-right" />
    </>
  );
}
