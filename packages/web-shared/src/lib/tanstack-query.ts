import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import type { QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      invalidateQueryKeys?: QueryKey[];
      successMessage?: string;
      errorMessage?: string;
      // The caller shows the outcome itself (inline), so no automatic toast.
      quiet?: boolean;
    };
  }
}

// What a customer sees (catalog, prices, banners, cart) depends on the franchise of their
// address, so any change to the addresses makes all of it stale. Keys match by prefix:
// oRPC keys look like [["services", "packages", "list"], { type: "query", input }].
const ADDRESS_BOUND_KEYS: QueryKey[] = [[["services"]], [["banners"]], [["cart"]]];

const isAddressMutation = (key: readonly unknown[] | undefined) => {
  const path: unknown = key?.[0];
  return Array.isArray(path) && path[0] === "addresses";
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data counts as fresh for 30 s: going back to a page or re-mounting a
      // component shows what we have instead of asking the server again.
      // Queries with their own refetchInterval (live lists) still poll.
      staleTime: 30_000,
      // Coming back to the tab should not re-send every active query.
      refetchOnWindowFocus: false,
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      toast.error(error.message, {
        action: {
          label: "Retry",
          onClick: () => {
            void queryClient.refetchQueries({ type: "active" });
          },
        },
      });
    },
  }),

  mutationCache: new MutationCache({
    onSuccess: (data, _vars, _ctx, mutation) => {
      if (isAddressMutation(mutation.options.mutationKey)) {
        for (const queryKey of ADDRESS_BOUND_KEYS) {
          void queryClient.invalidateQueries({ queryKey });
        }
      }

      if (mutation.meta?.quiet === true) {
        return;
      }

      if (mutation.meta?.successMessage !== undefined) {
        toast.success(mutation.meta.successMessage);
        return;
      }

      if (
        // oxlint-disable-next-line typescript/strict-boolean-expressions
        data &&
        typeof data === "object" &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        toast.success(data.message);
      }
    },

    onError: (_error, _vars, _ctx, mutation) => {
      if (mutation.meta?.quiet === true) {
        return;
      }

      if (mutation.meta?.errorMessage !== undefined) {
        toast.error(mutation.meta.errorMessage);
        return;
      }

      toast.error(_error.message);
    },

    onSettled: (_data, _error, _vars, _ctx, mutation) => {
      const keys = mutation.meta?.invalidateQueryKeys;

      if (Array.isArray(keys)) {
        for (const queryKey of keys) {
          void queryClient.invalidateQueries({ queryKey });
        }
      }
    },
  }),
});
