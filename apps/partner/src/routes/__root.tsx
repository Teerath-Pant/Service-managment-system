import type { QueryClient } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
} from "@tanstack/react-router";

import "../index.css";
import type { rpc } from "@shared/lib/rpc";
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
        title: "OdyNow Partner",
      },
      {
        name: "description",
        content: "OdyNow Partner is a web application",
      },
    ],
    links: [
      {
        rel: "icon",
        type: "image/png",
        href: "/favicon.png",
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
