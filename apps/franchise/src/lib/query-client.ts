import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      successMessage?: string;
      errorMessage?: string;
    };
  }
}

export const franchiseQueryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: false,
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      toast.error(error.message);
    },
  }),
  mutationCache: new MutationCache({
    onSuccess: (_data, _vars, _ctx, mutation) => {
      if (mutation.meta?.successMessage !== undefined) {
        toast.success(mutation.meta.successMessage);
      }
    },
    onError: (error, _vars, _ctx, mutation) => {
      if (mutation.meta?.errorMessage !== undefined) {
        toast.error(mutation.meta.errorMessage);
        return;
      }
      toast.error(error.message);
    },
  }),
});
