import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  clearGuestCart,
  getGuestCart,
  removeGuestItem,
  upsertGuestItem,
} from "@/lib/guest-cart";
import type { GuestCartItem } from "@/lib/guest-cart";

export type CartHookItem = {
  id: string;
  packageId: string;
  packageName: string;
  basePrice: string;
  discountPrice: string | null;
  quantity: number;
};

export type PackageSnapshot = {
  id: string;
  name: string;
  basePrice: string;
  discountPrice: string | null;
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

  const [guestItems, setGuestItems] = useState<GuestCartItem[]>(() =>
    isLoggedIn ? [] : getGuestCart(),
  );

  // useEffect(() => {
  //   if (!isLoggedIn || syncedRef.current) {
  //     return;
  //   }
  //   syncedRef.current = true;

  //   const pending = getGuestCart();
  //   if (pending.length === 0) {
  //     return;
  //   }

  //   void (async () => {
  //     for (const item of pending) {
  //       await addItemMutation.mutateAsync({
  //         packageId: item.packageId,
  //         quantity: item.quantity,
  //       });
  //     }
  //     clearGuestCart();
  //     setGuestItems([]);
  //     await invalidateCart();
  //   })();
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [isLoggedIn]);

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
        quantity: item.quantity,
      }))
    : guestItems.map((item) => ({
        id: `guest:${item.packageId}`,
        packageId: item.packageId,
        packageName: item.packageName,
        basePrice: item.basePrice,
        discountPrice: item.discountPrice,
        quantity: item.quantity,
      }));

  const getQuantity = (packageId: string) =>
    items.find((i) => i.packageId === packageId)?.quantity ?? 0;
  const setQuantity = (pkg: PackageSnapshot, quantity: number) => {
    if (isLoggedIn) {
      const existing = serverCart?.items.find((i) => i.packageId === pkg.id);
      if (quantity <= 0) {
        if (existing) {
          removeItemMutation.mutate({ cartItemId: existing.id });
        }
        return;
      }
      if (existing) {
        updateItemMutation.mutate({ cartItemId: existing.id, quantity });
      } else {
        addItemMutation.mutate({ packageId: pkg.id, quantity });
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
        },
        quantity,
      ),
    );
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
  const totalAmount = items.reduce(
    (sum, i) => sum + Number(i.discountPrice ?? i.basePrice) * i.quantity,
    0,
  );

  return {
    items,
    isLoading: isLoggedIn ? serverLoading : false,
    getQuantity,
    setQuantity,
    removeItem,
    clearCart,
    totalCount,
    totalAmount,
  };
}
