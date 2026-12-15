// Customer wallet (packages/rpc-contract/src/wallet.ts): refunds land here.
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { useSessionUser } from '@/lib/shared/auth-client';
import { allRows, PAGE_SIZE, paged, rpc } from '@/lib/shared/rpc';

export const useWalletBalance = () => {
  const { user } = useSessionUser();
  return useQuery({ ...rpc.wallet.balance.queryOptions(), enabled: !!user });
};

/** Newest first, loaded page by page as the user scrolls. */
export const useWalletHistory = () => {
  const { user } = useSessionUser();
  return useInfiniteQuery(rpc.wallet.history.infiniteOptions({ input: (page: number) => ({ page, pageSize: PAGE_SIZE }), ...paged, select: allRows, enabled: !!user }));
};
