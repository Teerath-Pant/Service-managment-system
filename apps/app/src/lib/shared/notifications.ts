// In-app inbox (packages/rpc-contract/src/notifications.ts). Shared by customers and partners.
import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';

import { useSessionUser } from '@/lib/shared/auth-client';
import { allRows, PAGE_SIZE, paged, queryClient, rpc } from '@/lib/shared/rpc';
import type { RPCClientOutputs } from '@/lib/shared/rpc-types';

export type Notification = RPCClientOutputs['notifications']['list']['items'][number];

const refresh = () => queryClient.invalidateQueries({ queryKey: rpc.notifications.key() });

// Loads page by page as the user scrolls. Pushes (lib/shared/push.ts) refresh this list as they arrive; the unread count is polled slowly as a fallback.
export const useNotifications = () =>
  useInfiniteQuery(rpc.notifications.list.infiniteOptions({ input: (page: number) => ({ page, pageSize: PAGE_SIZE }), ...paged, select: allRows }));

export function useUnreadCount() {
  const { user } = useSessionUser();
  return useQuery({ ...rpc.notifications.unreadCount.queryOptions(), enabled: !!user, refetchInterval: 120_000 }).data?.count ?? 0;
}

export const useMarkRead = () => useMutation(rpc.notifications.markRead.mutationOptions({ onSuccess: () => void refresh() }));
export const useMarkAllRead = () => useMutation(rpc.notifications.markAllRead.mutationOptions({ onSuccess: () => void refresh() }));
