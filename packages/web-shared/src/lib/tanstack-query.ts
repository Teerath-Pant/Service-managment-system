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

export const queryClient = new QueryClient({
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
