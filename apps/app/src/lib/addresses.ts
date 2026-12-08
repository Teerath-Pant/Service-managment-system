// Saved addresses from the server (packages/rpc-contract/src/addresses.ts).
import { useMutation, useQuery } from '@tanstack/react-query';
import { Briefcase, House, MapPin } from 'lucide-react-native';

import { useSessionUser } from '@/lib/auth-client';
import { queryClient, rpc } from '@/lib/rpc';
import type { RPCClientOutputs } from '@/lib/rpc-types';
import type { Address } from '@/data/addresses';
import { PHOTOS } from '@/data/photos';

export type ServerAddress = RPCClientOutputs['addresses']['get'];

const listInput = { page: 1, pageSize: 50 };
const invalidate = () => queryClient.invalidateQueries({ queryKey: rpc.addresses.key() });

/** "Home" and "Work" get their own icon and photo; any other label is a pin. */
export const kindOf = (label: string | null) => (label === 'Home' ? 'home' : label === 'Work' ? 'work' : 'other');
const LOOKS = {
  home: { icon: House, image: PHOTOS.placeHome },
  work: { icon: Briefcase, image: PHOTOS.placeWork },
  other: { icon: MapPin, image: PHOTOS.placeOther },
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
  return {
    addresses: list.map(toAddress),
    loading: !!user && q.isPending,
    /** The one marked default, else the first. */
    defaultId: (list.find((a) => a.isDefault) ?? list[0])?.id ?? null,
  };
}

export const useCreateAddress = () => useMutation(rpc.addresses.create.mutationOptions({ onSuccess: invalidate }));
export const useUpdateAddress = () => useMutation(rpc.addresses.update.mutationOptions({ onSuccess: invalidate }));
