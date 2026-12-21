// Saved addresses from the server (packages/rpc-contract/src/addresses.ts).
import { useMutation, useQuery } from '@tanstack/react-query';
import { Briefcase, House, MapPin } from 'lucide-react-native';

import { useSessionUser } from '@/lib/shared/auth-client';
import { queryClient, rpc } from '@/lib/shared/rpc';
import type { RPCClientOutputs } from '@/lib/shared/rpc-types';
import type { Address } from '@/data/addresses';

export type ServerAddress = RPCClientOutputs['addresses']['get'];

const listInput = { page: 1, pageSize: 50 };
const invalidate = () => queryClient.invalidateQueries({ queryKey: rpc.addresses.key() });

/** "Home" and "Work" get their own icon; any other label is a pin. */
export const kindOf = (label: string | null) => (label === 'Home' ? 'home' : label === 'Work' ? 'work' : 'other');
const LOOKS = {
  home: { icon: House },
  work: { icon: Briefcase },
  other: { icon: MapPin },
};

/** The server address in the shape the app's cards use; `raw` keeps every field. */
export function toAddress(a: ServerAddress): Address {
  const label = a.label?.trim() || 'Address';
  return {
    id: a.id,
    label,
    street: a.addressLine1,
    detail: [a.addressLine2, a.landmark, `${a.city} ${a.postalCode}`].filter(Boolean).join(' · '),
    ...LOOKS[kindOf(a.label)],
    raw: a,
  };
}

export function useAddresses() {
  const { user } = useSessionUser();
  const q = useQuery({ ...rpc.addresses.list.queryOptions({ input: listInput }), enabled: !!user });
  const list = user ? (q.data?.items ?? []) : [];
  // Which saved pincodes a franchise covers; unknown (loading or failed) counts as served, so nothing blocks on it.
  const postalCodes = [...new Set(list.map((a) => a.postalCode.trim()))].sort();
  const served = useQuery({
    ...rpc.franchises.servedPostalCodes.queryOptions({ input: { postalCodes } }),
    enabled: !!user && postalCodes.length > 0,
    staleTime: 60_000,
  }).data?.served;
  return {
    addresses: list.map((a) => ({ ...toAddress(a), unserved: !!served && !served.includes(a.postalCode.trim()) })),
    loading: !!user && q.isPending,
    /** The server has answered: this user has no saved address. */
    none: !!user && q.isSuccess && list.length === 0,
    /** The one marked default, else the first. */
    defaultId: (list.find((a) => a.isDefault) ?? list[0])?.id ?? null,
  };
}

export const useCreateAddress = () => useMutation(rpc.addresses.create.mutationOptions({ onSuccess: invalidate }));
/** Soft delete on the server: gone from the list, old bookings keep it. */
export const useDeleteAddress = () => useMutation(rpc.addresses.delete.mutationOptions({ onSuccess: invalidate }));
export const useUpdateAddress =() => useMutation(rpc.addresses.update.mutationOptions({ onSuccess: invalidate }));
