import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  clearGuestCart,
  getGuestCart,
  removeGuestItem,
  setGuestAddons,
  upsertGuestItem,
} from "@/lib/guest-cart";
import type { GuestCartAddon, GuestCartItem } from "@/lib/guest-cart";

export type CartAddon = GuestCartAddon;

export type CartHookItem = {
  id: string;
  packageId: string;
  packageName: string;
  basePrice: string;
  discountPrice: string | null;
  image?: string | null;
  quantity: number;
  addons: CartAddon[];
};

export type PackageSnapshot = {
  id: string;
  name: string;
  basePrice: string;
  discountPrice: string | null;
  image?: string | null;
};
export function useCart(session: unknown) {
  const queryClient = useQueryClient();
  const isLoggedIn = Boolean(session);
  const syncedRef = useRef(false);

  const cartQuery = rpc.cart.get.queryOptions({ enabled: isLoggedIn });
  const { data: serverCart, isLoading: serverLoading } = useQuery(cartQuery);

  const invalidateCart = async () => {
    await queryClient.invalidateQueries({ queryKey: rpc.cart.get.key() });
  };

  const addItemMutation = useMutation(
    rpc.cart.addItem.mutationOptions({ onSuccess: invalidateCart }),
  );
  const updateItemMutation = useMutation(
    rpc.cart.updateItem.mutationOptions({ onSuccess: invalidateCart }),
  );
  const removeItemMutation = useMutation(
    rpc.cart.removeItem.mutationOptions({ onSuccess: invalidateCart }),
  );
  const clearMutation = useMutation(
    rpc.cart.clear.mutationOptions({ onSuccess: invalidateCart }),
  );

  const [guestItems, setGuestItems] = useState<GuestCartItem[]>([]);

  useEffect(() => {
    const syncGuestCart = () => {
      if (!isLoggedIn) {
        setGuestItems(getGuestCart());
      }
    };

    syncGuestCart();
    window.addEventListener("guest-cart-change", syncGuestCart);
    window.addEventListener("storage", syncGuestCart);
    return () => {
      window.removeEventListener("guest-cart-change", syncGuestCart);
      window.removeEventListener("storage", syncGuestCart);
    };
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn || syncedRef.current) {
      return;
    }
    syncedRef.current = true;

    const pending = getGuestCart();
    if (pending.length === 0) {
      return;
    }

    void (async () => {
      await Promise.all(
        pending.map(async(item) =>
          await addItemMutation.mutateAsync({
            packageId: item.packageId,
            quantity: item.quantity,
            addonIds: item.addons.map((addon) => addon.addonId),
          }),
        ),
      );
      clearGuestCart();
      setGuestItems([]);
      await invalidateCart();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoggedIn]);

  const items: CartHookItem[] = isLoggedIn
    ? (serverCart?.items ?? []).map((item) => ({
        id: item.id,
        packageId: item.packageId,
        packageName: item.packageName,
        basePrice: item.basePrice,
        discountPrice: item.discountPrice,
        image: null,
        quantity: item.quantity,
        addons: item.addons.map((addon) => ({
          addonId: addon.addonId,
          name: addon.name,
          price: addon.price,
        })),
      }))
    : guestItems.map((item) => ({
        id: `guest:${item.packageId}`,
        packageId: item.packageId,
        packageName: item.packageName,
        basePrice: item.basePrice,
        discountPrice: item.discountPrice,
        image: item.image ?? null,
        quantity: item.quantity,
        addons: item.addons,
      }));

  const getQuantity = (packageId: string) =>
    items.find((i) => i.packageId === packageId)?.quantity ?? 0;
  // `addons` undefined keeps what the item already has.
  const setQuantity = (
    pkg: PackageSnapshot,
    quantity: number,
    addons?: CartAddon[],
  ) => {
    if (isLoggedIn) {
      const existing = serverCart?.items.find((i) => i.packageId === pkg.id);
      if (quantity <= 0) {
        if (existing) {
          removeItemMutation.mutate({ cartItemId: existing.id });
        }
        return;
      }
      const addonIds = addons?.map((addon) => addon.addonId);
      if (existing) {
        updateItemMutation.mutate({
          cartItemId: existing.id,
          quantity,
          ...(addonIds === undefined ? {} : { addonIds }),
        });
      } else {
        addItemMutation.mutate({
          packageId: pkg.id,
          quantity,
          ...(addonIds === undefined ? {} : { addonIds }),
        });
      }
      return;
    }

    setGuestItems(
      upsertGuestItem(
        {
          packageId: pkg.id,
          packageName: pkg.name,
          basePrice: pkg.basePrice,
          discountPrice: pkg.discountPrice,
          image: pkg.image ?? null,
        },
        quantity,
        addons,
      ),
    );
  };

  // Replaces the add-ons of a package that is already in the cart.
  const setAddons = (packageId: string, addons: CartAddon[]) => {
    if (isLoggedIn) {
      const existing = serverCart?.items.find((i) => i.packageId === packageId);
      if (existing) {
        updateItemMutation.mutate({
          cartItemId: existing.id,
          addonIds: addons.map((addon) => addon.addonId),
        });
      }
      return;
    }
    setGuestItems(setGuestAddons(packageId, addons));
  };

  const removeItem = (packageId: string) => {
    if (isLoggedIn) {
      const existing = serverCart?.items.find((i) => i.packageId === packageId);
      if (existing) {
        removeItemMutation.mutate({ cartItemId: existing.id });
      }
      return;
    }
    setGuestItems(removeGuestItem(packageId));
  };

  const clearCart = () => {
    if (isLoggedIn) {
      clearMutation.mutate({});
    } else {
      clearGuestCart();
      setGuestItems([]);
    }
  };

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  // Same as the server: add-ons are added once per package, not per unit.
  const totalAmount = items.reduce(
    (sum, i) =>
      sum +
      Number(i.discountPrice ?? i.basePrice) * i.quantity +
      i.addons.reduce((addonSum, a) => addonSum + Number(a.price), 0),
    0,
  );

  return {
    items,
    isLoading: isLoggedIn ? serverLoading : false,
    getQuantity,
    setQuantity,
    setAddons,
    removeItem,
    clearCart,
    totalCount,
    totalAmount,
  };
}
