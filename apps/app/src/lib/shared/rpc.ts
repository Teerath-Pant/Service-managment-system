import { createORPCClient } from '@orpc/client';
import { RPCLink } from '@orpc/client/fetch';
import { createTanstackQueryUtils } from '@orpc/tanstack-query';
import type { RpcContractRouterClient } from '@repo/rpc-contract';
import { MutationCache, QueryCache, QueryClient, type InfiniteData } from '@tanstack/react-query';
import { toast } from 'sonner-native';

import { API_URL, authClient } from './auth-client';

// Native fetch keeps no cookies, so send the stored session cookie by hand.
const link = new RPCLink({
  url: `${API_URL}/rpc`,
  // `expo-origin` as the login calls send it: without it the server takes a call to the live domain for the
  // web app served there, looks for that app's cookie and answers Unauthorized.
  headers: () => ({ cookie: authClient.getCookie(), 'expo-origin': 'odynow://' }),
  fetch: (request, init) => fetch(request, { ...init, credentials: 'omit' }),
});

export const client: RpcContractRouterClient = createORPCClient(link);

/** Typed query/mutation options: `useQuery(rpc.cart.get.queryOptions())`. */
export const rpc = createTanstackQueryUtils(client);

/** Rows per page for lists that load as you scroll. */
export const PAGE_SIZE = 20;

/**
 * Options for a list endpoint with offset pagination, loaded page by page with `useInfiniteQuery`:
 * `useInfiniteQuery(rpc.x.list.infiniteOptions({ input: (page: number) => ({ page, pageSize: PAGE_SIZE }), ...paged, select: allRows }))`.
 */
export const paged = {
  initialPageParam: 1,
  getNextPageParam: (last: { page: number; totalPages: number }) => (last.page < last.totalPages ? last.page + 1 : undefined),
};

/**
 * Every loaded row in `data.items`, like a plain list query. A row added while scrolling pushes
 * the others one place down, so the next page can repeat one; the first copy is kept.
 */
export const allRows = <T extends { id: string }>(d: InfiniteData<{ items: T[] }, unknown>) => ({
  items: [...new Map(d.pages.flatMap((p) => p.items).map((x) => [x.id, x] as const)).values()],
});

/** FlatList props that load the next page when the user scrolls near the end. */
export function morePages(q: { hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage: () => unknown }) {
  return {
    onEndReachedThreshold: 0.5,
    onEndReached: () => void (q.hasNextPage && !q.isFetchingNextPage && q.fetchNextPage()),
  };
}

// What a customer sees (catalog, prices, banners, cart) depends on the franchise of their
// address, so any change to the addresses makes all of it stale. Keys match by prefix:
// oRPC keys look like [['services', 'packages', 'list'], { type: 'query', input }].
const ADDRESS_BOUND_KEYS = [[['services']], [['banners']], [['cart']]];

const isAddressMutation = (key: readonly unknown[] | undefined) => {
  const path: unknown = key?.[0];
  return Array.isArray(path) && path[0] === 'addresses';
};

// A request that never reached the server (no internet, server down) carries raw platform text,
// e.g. "java.net.UnknownHostException: Unable to resolve host...". Never show that to people.
const NETWORK = /network request failed|failed to fetch|fetch failed|java\.|exception|timed? ?out|unable to resolve host/i;
const OFFLINE = 'No internet connection. Check it and try again.';

/** Toast text for any error: the server's own message, or a plain line when the request failed on the way. */
export function errorText(e: unknown, fallback = 'Something went wrong. Try again.') {
  const message = (e as { message?: unknown } | null)?.message;
  if (e instanceof TypeError || (typeof message === 'string' && NETWORK.test(message))) return OFFLINE;
  return typeof message === 'string' && message ? message : fallback;
}

/** Error toast; the no-internet one shows once however many requests fail. */
export function toastError(e: unknown, fallback?: string) {
  const text = errorText(e, fallback);
  toast.error(text, text === OFFLINE ? { id: 'offline' } : undefined);
}

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
  queryCache: new QueryCache({ onError: (e) => toastError(e) }),
  // meta.silent: the mutation shows its own errors.
  mutationCache: new MutationCache({
    onSuccess: (_d, _v, _c, m) => {
      if (!isAddressMutation(m.options.mutationKey)) return;
      for (const queryKey of ADDRESS_BOUND_KEYS) void queryClient.invalidateQueries({ queryKey });
    },
    onError: (e, _v, _c, m) => void (m.meta?.silent || toastError(e)),
  }),
});
