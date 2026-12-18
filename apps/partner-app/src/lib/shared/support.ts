// Support tickets (packages/rpc-contract/src/support.ts). Customers and partners use the same calls.
import { useMutation, useQuery } from '@tanstack/react-query';

import { queryClient, rpc } from '@/lib/shared/rpc';
import type { RPCClientOutputs } from '@/lib/shared/rpc-types';

export type Ticket = RPCClientOutputs['support']['listMine']['items'][number];
export type TicketStatus = Ticket['status'];

export const TICKET_LABEL: Record<TicketStatus, string> = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved', closed: 'Closed' };

const refresh = () => queryClient.invalidateQueries({ queryKey: rpc.support.key() });

// ponytail: first 50 tickets only.
export const useMyTickets = (enabled = true) => useQuery({ ...rpc.support.listMine.queryOptions({ input: { page: 1, pageSize: 50 } }), enabled });

/** Tickets about one booking only, filtered by the server. */
export const useBookingTickets = (bookingId: string) => useQuery(rpc.support.listMine.queryOptions({ input: { page: 1, pageSize: 20, bookingId } }));

/** Polls while open so admin replies show up. */
export const useTicket = (id: string) =>
  useQuery({
    ...rpc.support.get.queryOptions({ input: { id } }),
    refetchInterval: (q) => (q.state.data && q.state.data.status !== 'closed' ? 20_000 : false),
  });

export const useCreateTicket = () => useMutation(rpc.support.create.mutationOptions({ onSuccess: () => void refresh() }));
export const useReplyTicket = () => useMutation(rpc.support.reply.mutationOptions({ onSuccess: () => void refresh() }));
export const useCloseTicket = () => useMutation(rpc.support.close.mutationOptions({ onSuccess: () => void refresh() }));
