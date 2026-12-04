import type { QueryClient } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
} from "@tanstack/react-router";

import "../index.css";
import type { rpc } from "@/lib/rpc";
import { Toaster } from "sonner";

export interface RouterAppContext {
  rpc: typeof rpc;
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
  component: RootComponent,
  head: () => ({
    meta: [
      {
        title: "field-service-management",
      },
      {
        name: "description",
        content: "field-service-management is a web application",
      },
    ],
    links: [
      {
        rel: "icon",
        href: "/favicon.ico",
      },
    ],
  }),
});

function RootComponent() {
  return (
    <>
      <Outlet />
      <Toaster/>
    </>
  );
}
