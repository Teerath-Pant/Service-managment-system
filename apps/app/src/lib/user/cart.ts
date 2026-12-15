// The server cart (packages/rpc-contract/src/cart.ts). One line per package; adding the same
// package again raises its quantity and replaces its add-ons, as the server does.
import { useMutation, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { toast } from 'sonner-native';

import type { BillLine } from '@/lib/user/pricing';
import { useSessionUser } from '@/lib/shared/auth-client';
import { artFor, usePackages } from '@/lib/shared/catalog';
import { queryClient, rpc } from '@/lib/shared/rpc';
import type { RPCClientOutputs } from '@/lib/shared/rpc-types';
import type { CartItem } from '@/lib/shared/app-store';

type ServerCart = RPCClientOutputs['cart']['get'];

const cartKey = rpc.cart.get.queryKey();
// Every cart API answers with the whole cart, so put it straight into the cache.
// On an error the shown cart was stale (a double tap, or a line already gone):
// read it again, and say nothing when the line simply no longer exists.
const onCart = {
  meta: { silent: true },
  onSuccess: (cart: ServerCart) => queryClient.setQueryData(cartKey, cart),
  onError: (e: Error) => {
    void queryClient.invalidateQueries({ queryKey: cartKey });
    if ((e as { code?: string }).code !== 'NOT_FOUND') toast.error(e.message);
  },
};

/** Checks a coupon against the current subtotal; checks again whenever the subtotal changes. */
export function useCoupon(code: string | null, subtotal: number) {
  const q = useQuery({
    ...rpc.coupons.validate.queryOptions({ input: { code: code ?? '', orderAmount: subtotal.toFixed(2) } }),
    enabled: !!code && subtotal > 0,
  });
  const valid = !!code && !!q.data?.valid;
  return {
    checking: !!code && q.isFetching,
    discount: valid ? Number(q.data?.discountAmount ?? 0) : 0,
    /** Why the code doesn't apply, from the server. */
    error: code && q.data && !q.data.valid ? (q.data.message ?? 'This code can’t be used') : null,
  };
}

export function useServerCart() {
  const { user, role } = useSessionUser();
  // Only customers have a cart; partners share this store but never book.
  const cart = useQuery({ ...rpc.cart.get.queryOptions(), enabled: role === 'customer' });
  // Tax % lives on the package, which the cart doesn't return.
  const packages = usePackages();

  const add = useMutation(rpc.cart.addItem.mutationOptions(onCart));
  const update = useMutation(rpc.cart.updateItem.mutationOptions(onCart));
  const remove = useMutation(rpc.cart.removeItem.mutationOptions(onCart));
  const clear = useMutation(rpc.cart.clear.mutationOptions(onCart));

  const raw = user ? (cart.data?.items ?? []) : [];
  const items: CartItem[] = raw.map((i) => {
    const unit = Number(i.discountPrice ?? i.basePrice);
    const addonTotal = i.addons.reduce((sum, a) => sum + Number(a.price), 0);
    return {
      id: i.id,
      packageId: i.packageId,
      addonIds: i.addons.map((a) => a.addonId),
      addons: i.addons.map((a) => ({ id: a.addonId, name: a.name })),
      name: i.packageName,
      price: unit,
      qty: i.quantity,
      // Add-ons count once per line, not per quantity (server rule).
      lineTotal: unit * i.quantity + addonTotal,
      detail: i.addons.length ? `+ ${i.addons.map((a) => a.name).join(', ')}` : undefined,
      art: artFor(i.packageName, packages.data.find((p) => p.id === i.packageId)?.image),
    };
  });

  const taxOf = (packageId?: string) => Number(packages.data.find((p) => p.id === packageId)?.taxPercentage ?? 0);
  const lines: BillLine[] = items.map((i) => ({ total: i.lineTotal ?? i.price * i.qty, taxPercent: taxOf(i.packageId) }));

  return {
    cartId: cart.data?.id ?? null,
    items,
    lines,
    loading: !!user && cart.isPending,
    count: items.reduce((n, i) => n + i.qty, 0),
    total: lines.reduce((sum, l) => sum + l.total, 0),
    qtyInCart: (packageId: string) => items.find((i) => i.packageId === packageId)?.qty ?? 0,
    add: (packageId: string, addonIds?: string[], onDone?: () => void) => {
      if (!user) {
        toast('Log in to add services', { description: 'Your cart is saved to your account.' });
        router.push('/login');
        return;
      }
      add.mutate({ packageId, quantity: 1, addonIds }, { onSuccess: () => onDone?.() });
    },
    setQty: (cartItemId: string, quantity: number) =>
      quantity <= 0 ? remove.mutate({ cartItemId }) : update.mutate({ cartItemId, quantity }),
    /** Replaces every add-on of a cart line. */
    setAddons: (cartItemId: string, addonIds: string[]) => update.mutate({ cartItemId, addonIds }),
    clear: () => clear.mutate(undefined),
  };
}
