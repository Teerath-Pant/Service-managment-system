// In-app inbox (packages/rpc-contract/src/notifications.ts). Shared by customers and partners.
import { useMutation, useQuery } from '@tanstack/react-query';

import { useSessionUser } from '@/lib/shared/auth-client';
import { queryClient, rpc } from '@/lib/shared/rpc';
import type { RPCClientOutputs } from '@/lib/shared/rpc-types';

export type Notification = RPCClientOutputs['notifications']['list']['items'][number];

const refresh = () => queryClient.invalidateQueries({ queryKey: rpc.notifications.key() });

// ponytail: first 100 only, polled every minute; switch to push (expo-notifications) when the server sends them.
export const useNotifications = () => useQuery(rpc.notifications.list.queryOptions({ input: { page: 1, pageSize: 100 } }));

export function useUnreadCount() {
  const { user } = useSessionUser();
  return useQuery({ ...rpc.notifications.unreadCount.queryOptions(), enabled: !!user, refetchInterval: 60_000 }).data?.count ?? 0;
}

export const useMarkRead = () => useMutation(rpc.notifications.markRead.mutationOptions({ onSuccess: () => void refresh() }));
export const useMarkAllRead = () => useMutation(rpc.notifications.markAllRead.mutationOptions({ onSuccess: () => void refresh() }));
