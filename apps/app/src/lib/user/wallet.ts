// Customer wallet (packages/rpc-contract/src/wallet.ts): refunds land here and pay request visiting charges.
import { useQuery } from '@tanstack/react-query';

import { useSessionUser } from '@/lib/shared/auth-client';
import { rpc } from '@/lib/shared/rpc';

export const useWalletBalance = () => {
  const { user } = useSessionUser();
  return useQuery({ ...rpc.wallet.balance.queryOptions(), enabled: !!user });
};

// ponytail: latest 50 entries; page it when histories get long.
export const useWalletHistory = () => {
  const { user } = useSessionUser();
  return useQuery({ ...rpc.wallet.history.queryOptions({ input: { page: 1, pageSize: 50 } }), enabled: !!user });
};
