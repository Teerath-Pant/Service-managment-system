// The server cart (packages/rpc-contract/src/cart.ts). One line per package; adding the same
// package again raises its quantity and replaces its add-ons, as the server does.
import { useMutation, useQueries, useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { toast } from 'sonner-native';

import type { BillLine } from '@/lib/user/pricing';
import { useSessionUser } from '@/lib/shared/auth-client';
import { addonsOptions, artFor, usePackages } from '@/lib/shared/catalog';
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
    const base = Number(i.basePrice);
    const addonTotal = i.addons.reduce((sum, a) => sum + Number(a.price), 0);
    return {
      id: i.id,
      packageId: i.packageId,
      addonIds: i.addons.map((a) => a.addonId),
      addons: i.addons.map((a) => ({ id: a.addonId, name: a.name })),
      name: i.packageName,
      price: unit,
      mrp: base > unit ? base : undefined,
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
    /** An add or an update is on its way; suggestion buttons wait for it. */
    busy: add.isPending || update.isPending,
  };
}

const MAX_SUGGESTIONS = 8;

/**
 * What to offer under the cart, from data the phone already has:
 * add-ons of the services in the cart (not yet picked), then services from the same
 * sub-categories, then featured ones. Services come from the package list the cart already
 * loads, so they cost no request; add-ons are one cached call per cart line.
 */
export function useCartSuggestions(items: CartItem[]) {
  const packages = usePackages();
  const addonLists = useQueries({
    // Add-ons rarely change: keep them 5 minutes.
    queries: items.map((i) => ({ ...addonsOptions(i.packageId ?? ''), enabled: !!i.packageId, staleTime: 5 * 60_000 })),
  });

  const addons = items
    .flatMap((item, i) =>
      (addonLists[i]?.data?.items ?? [])
        .filter((a) => a.isActive && !item.addonIds?.includes(a.id))
        .map((a) => ({ id: a.id, name: a.name, price: Number(a.price), lineId: item.id, addonIds: item.addonIds ?? [], service: item.name })),
    )
    .slice(0, MAX_SUGGESTIONS);

  const inCart = new Set(items.map((i) => i.packageId));
  const subs = new Set(packages.data.filter((p) => inCart.has(p.id)).map((p) => p.subcategoryId));
  const fresh = packages.data.filter((p) => !inCart.has(p.id));
  const services = [...fresh.filter((p) => subs.has(p.subcategoryId)), ...fresh.filter((p) => p.isFeatured && !subs.has(p.subcategoryId))].slice(0, MAX_SUGGESTIONS);

  return { addons, services };
}

export type AddonSuggestion = ReturnType<typeof useCartSuggestions>['addons'][number];
