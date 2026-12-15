import { createORPCClient } from '@orpc/client';
import { RPCLink } from '@orpc/client/fetch';
import { createTanstackQueryUtils } from '@orpc/tanstack-query';
import type { RpcContractRouterClient } from '@repo/rpc-contract';
import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { toast } from 'sonner-native';

import { API_URL, authClient } from './auth-client';

// Native fetch keeps no cookies, so send the stored session cookie by hand.
const link = new RPCLink({
  url: `${API_URL}/rpc`,
  headers: () => ({ cookie: authClient.getCookie() }),
  fetch: (request, init) => fetch(request, { ...init, credentials: 'omit' }),
});

export const client: RpcContractRouterClient = createORPCClient(link);

/** Typed query/mutation options: `useQuery(rpc.cart.get.queryOptions())`. */
export const rpc = createTanstackQueryUtils(client);

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
  queryCache: new QueryCache({ onError: (e) => toast.error(e.message) }),
  // meta.silent: the mutation shows its own errors.
  mutationCache: new MutationCache({ onError: (e, _v, _c, m) => void (m.meta?.silent || toast.error(e.message)) }),
});
