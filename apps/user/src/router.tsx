import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";

import { rpc } from "@shared/lib/rpc";
import { queryClient as browserQueryClient } from "@shared/lib/tanstack-query";

import { routeTree } from "./routeTree.gen";

export function getRouter() {
  // The server handles many visitors, so each request gets its own cache.
  const queryClient = import.meta.env.SSR ? new QueryClient() : browserQueryClient;

  const router = createRouter({
    routeTree,
    defaultPreload: "intent",
    scrollRestoration: true,
    context: { rpc, queryClient },
  });

  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
