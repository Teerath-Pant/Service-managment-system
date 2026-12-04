import { useLoaderData } from "@tanstack/react-router";
import type { AnyRouter, RegisteredRouter } from "@tanstack/react-router";
import type { UseLoaderDataResult } from "@tanstack/router-core";

export function useSession<
  TRouter extends AnyRouter = RegisteredRouter,
  TSelected = unknown,
>(opts?: {
  select?: (
    data: UseLoaderDataResult<TRouter, "/_protected", true, unknown>
  ) => TSelected;
  structuralSharing?: boolean;
}): UseLoaderDataResult<TRouter, "/_protected", true, TSelected> {
  return useLoaderData({
    from: "/_protected",
    strict: true,
    ...opts,
  });
}
