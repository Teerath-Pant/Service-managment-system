const GUEST_CART_KEY = "guest-cart";

export type GuestCartItem = {
  packageId: string;
  packageName: string;
  basePrice: string;
  discountPrice: string | null;
  quantity: number;
};

// const isGuestCartItem = (value: unknown): value is GuestCartItem => {
//   if (typeof value !== "object" || value === null) {return false;}
//   const item = value as Record<string, unknown>;
//   return (
//     typeof item.packageId === "string" &&
//     typeof item.packageName === "string" &&
//     typeof item.basePrice === "string" &&
//     (item.discountPrice === null || typeof item.discountPrice === "string") &&
//     typeof item.quantity === "number"
//   );
// };

const hasProperty = <K extends string>(
  obj: object,
  key: K,
): obj is Record<K, unknown> => key in obj;

const isGuestCartItem = (value: unknown): value is GuestCartItem => {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  if (
    !hasProperty(value, "packageId") ||
    !hasProperty(value, "packageName") ||
    !hasProperty(value, "basePrice") ||
    !hasProperty(value, "discountPrice") ||
    !hasProperty(value, "quantity")
  ) {
    return false;
  }
  return (
    typeof value.packageId === "string" &&
    typeof value.packageName === "string" &&
    typeof value.basePrice === "string" &&
    (value.discountPrice === null || typeof value.discountPrice === "string") &&
    typeof value.quantity === "number"
  );
};
export const getGuestCart = (): GuestCartItem[] => {
  try {
    const raw = localStorage.getItem(GUEST_CART_KEY);
    if (raw === null || raw === "") {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isGuestCartItem);
    // return raw!==null ? (JSON.parse(raw) as GuestCartItem[]) : [];
  } catch {
    return [];
  }
};

const saveGuestCart = (items: GuestCartItem[]): GuestCartItem[] => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  return items;
};

export const upsertGuestItem = (
  item: Omit<GuestCartItem, "quantity">,
  quantity: number,
): GuestCartItem[] => {
  const withoutItem = getGuestCart().filter(
    (i) => i.packageId !== item.packageId,
  );
  if (quantity <= 0) {
    return saveGuestCart(withoutItem);
  }
  return saveGuestCart([...withoutItem, { ...item, quantity }]);
};

export const removeGuestItem = (packageId: string): GuestCartItem[] =>
  saveGuestCart(getGuestCart().filter((i) => i.packageId !== packageId));

export const clearGuestCart = (): GuestCartItem[] => saveGuestCart([]);
