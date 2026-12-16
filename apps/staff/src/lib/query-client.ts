import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import type { QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      invalidateQueryKeys?: QueryKey[];
      successMessage?: string;
      errorMessage?: string;
    };
  }
}

function isAuthGateError(error: Error): boolean {
  const msg = error.message.toLowerCase();
  return (
    msg.includes("unauthorized") ||
    msg.includes("forbidden") ||
    msg.includes("401") ||
    msg.includes("403")
  );
}

export const staffQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      // Until the backend exposes staff role permissions on server procedures,
      // suppress background query toast spam on 401/403 responses.
      if (isAuthGateError(error)) {
        return;
      }
      toast.error(error.message, {
        action: {
          label: "Retry",
          onClick: () => {
            void staffQueryClient.refetchQueries({ type: "active" });
          },
        },
      });
    },
  }),
  mutationCache: new MutationCache({
    onSuccess: (data, _vars, _ctx, mutation) => {
      if (mutation.meta?.successMessage !== undefined) {
        toast.success(mutation.meta.successMessage);
        return;
      }

      if (
        data !== null &&
        data !== undefined &&
        typeof data === "object" &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        toast.success(data.message);
      }
    },
    onError: (error, _vars, _ctx, mutation) => {
      if (mutation.meta?.errorMessage !== undefined) {
        toast.error(mutation.meta.errorMessage);
        return;
      }
      toast.error(error.message);
    },
    onSettled: (_data, _error, _vars, _ctx, mutation) => {
      const keys = mutation.meta?.invalidateQueryKeys;
      if (Array.isArray(keys)) {
        for (const queryKey of keys) {
          void staffQueryClient.invalidateQueries({ queryKey });
        }
      }
    },
  }),
});
