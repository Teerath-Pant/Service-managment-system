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
      { title: "OdyNow Staff" },
      {
        name: "description",
        content: "OdyNow Staff Operations Panel",
      },
    ],
    links: [{ rel: "icon", type: "image/png", href: "/favicon.png" }],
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
