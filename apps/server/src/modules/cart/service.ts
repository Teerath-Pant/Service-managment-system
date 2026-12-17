import { db } from "@repo/db";
import { DatabaseError } from "@repo/db/errors/database-error";
import { cartItemAddons, cartItems, carts } from "@repo/db/schema";
import type {
  AddToCartParsed,
  CartOutput,
  RemoveCartItemParsed,
  UpdateCartItemParsed,
} from "@repo/schemas/cart";
import { eq } from "drizzle-orm";

import { browseFranchiseId, customerPostalCode } from "@/lib/franchise-services";
import { franchisePriceOverrides, withFranchisePrice } from "@/lib/pricing";

// ------------------------------------
// Private helpers
// ------------------------------------

async function getOrCreateCart(userId: string, tx = db) {
  const existing = await tx.query.carts.findFirst({
    where: { userId },
  });

  if (existing) {
    return existing;
  }

  const [created] = await tx.insert(carts).values({ userId }).returning();

  if (!created) {
    throw new DatabaseError("Failed to create cart", "INSERT_FAILED", "carts");
  }

  return created;
}

// Inside a transaction pass `tx`: a read on `db` runs on another connection and
// cannot see the transaction's own writes, so it would return the old cart.
async function loadCart(
  cartId: string,
  userId: string,
  tx = db
): Promise<CartOutput> {
  const cart = await tx.query.carts.findFirst({
    where: { id: cartId },
    with: {
      items: {
        with: {
          package: true,
          addons: {
            with: {
              addon: true,
            },
          },
        },
      },
    },
  });

  if (!cart) {
    throw new DatabaseError("Cart not found", "NOT_FOUND", "carts");
  }

  // Same price the booking will charge: the franchise of the customer's address
  // sets its own price, the global one is the fallback.
  const franchiseId = await browseFranchiseId(await customerPostalCode(userId));
  const overrides =
    franchiseId === undefined
      ? undefined
      : await franchisePriceOverrides(
          tx,
          franchiseId,
          cart.items.map((item) => item.packageId)
        );

  return {
    id: cart.id,
    userId,
    items: cart.items.map((item) => {
      const priced = withFranchisePrice(
        {
          id: item.packageId,
          basePrice: item.package.basePrice,
          discountPrice: item.package.discountPrice ?? null,
        },
        overrides?.get(item.packageId)
      );
      return {
      id: item.id,
      packageId: item.packageId,
      packageName: item.package.name,
      basePrice: priced.basePrice,
      discountPrice: priced.discountPrice,
      quantity: item.quantity,
      addons: item.addons.map((a) => ({
        id: a.id,
        addonId: a.addonId,
        name: a.addon.name,
        price: a.addon.price,
      })),
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      };
    }),
    createdAt: cart.createdAt,
    updatedAt: cart.updatedAt,
  };
}

// ------------------------------------
// Public service
// ------------------------------------

export const CartService = {
  get: async (userId: string): Promise<CartOutput> => {
    const cart = await getOrCreateCart(userId);
    return await loadCart(cart.id, userId);
  },

  addItem: async (
    input: AddToCartParsed,
    userId: string
  ): Promise<CartOutput> =>
    await db.transaction(async (tx) => {
      // Validate package exists and is active
      const pkg = await tx.query.servicePackages.findFirst({
        where: { id: input.packageId, isActive: true },
      });

      if (!pkg) {
        throw new DatabaseError(
          "Package not found or inactive",
          "NOT_FOUND",
          "servicePackages"
        );
      }

      // Validate addons belong to this package and are active
      if (input.addonIds && input.addonIds.length > 0) {
        const addons = await tx.query.packageAddons.findMany({
          where: {
            id: { in: input.addonIds },
            packageId: input.packageId,
            isActive: true,
          },
        });

        if (addons.length !== input.addonIds.length) {
          throw new DatabaseError(
            "One or more add-ons are invalid, inactive, or do not belong to this package",
            "NOT_FOUND",
            "packageAddons"
          );
        }
      }

      const cart = await getOrCreateCart(userId, tx);

      // Check if this package is already in the cart
      const existing = await tx.query.cartItems.findFirst({
        where: { cartId: cart.id, packageId: input.packageId },
      });

      let cartItemId: string;

      if (existing) {
        // Increment quantity
        await tx
          .update(cartItems)
          .set({ quantity: existing.quantity + input.quantity })
          .where(eq(cartItems.id, existing.id));

        cartItemId = existing.id;

        // Replace addons: delete old, insert new
        await tx
          .delete(cartItemAddons)
          .where(eq(cartItemAddons.cartItemId, cartItemId));
      } else {
        const [inserted] = await tx
          .insert(cartItems)
          .values({
            cartId: cart.id,
            packageId: input.packageId,
            quantity: input.quantity,
          })
          .returning();

        if (!inserted) {
          throw new DatabaseError(
            "Failed to add item to cart",
            "INSERT_FAILED",
            "cartItems"
          );
        }

        cartItemId = inserted.id;
      }

      if (input.addonIds && input.addonIds.length > 0) {
        await tx.insert(cartItemAddons).values(
          input.addonIds.map((addonId) => ({
            cartItemId,
            addonId,
          }))
        );
      }

      return await loadCart(cart.id, userId, tx);
    }),

  updateItem: async (
    input: UpdateCartItemParsed,
    userId: string
  ): Promise<CartOutput> =>
    await db.transaction(async (tx) => {
      const cart = await tx.query.carts.findFirst({ where: { userId } });

      if (!cart) {
        throw new DatabaseError("Cart not found", "NOT_FOUND", "carts");
      }

      // Verify the cartItem belongs to this user''s cart
      const item = await tx.query.cartItems.findFirst({
        where: { id: input.cartItemId, cartId: cart.id },
      });

      if (!item) {
        throw new DatabaseError(
          "Cart item not found or does not belong to your cart",
          "NOT_FOUND",
          "cartItems"
        );
      }

      if (input.addonIds !== undefined) {
        // Validate new addons belong to this package and are active
        if (input.addonIds.length > 0) {
          const addons = await tx.query.packageAddons.findMany({
            where: {
              id: { in: input.addonIds },
              packageId: item.packageId,
              isActive: true,
            },
          });

          if (addons.length !== input.addonIds.length) {
            throw new DatabaseError(
              "One or more add-ons are invalid, inactive, or do not belong to this package",
              "NOT_FOUND",
              "packageAddons"
            );
          }
        }

        // Replace all addons
        await tx
          .delete(cartItemAddons)
          .where(eq(cartItemAddons.cartItemId, item.id));

        if (input.addonIds.length > 0) {
          await tx.insert(cartItemAddons).values(
            input.addonIds.map((addonId) => ({
              cartItemId: item.id,
              addonId,
            }))
          );
        }
      }

      if (input.quantity !== undefined) {
        await tx
          .update(cartItems)
          .set({ quantity: input.quantity })
          .where(eq(cartItems.id, item.id));
      }

      return await loadCart(cart.id, userId, tx);
    }),

  removeItem: async (
    input: RemoveCartItemParsed,
    userId: string
  ): Promise<CartOutput> =>
    await db.transaction(async (tx) => {
      const cart = await tx.query.carts.findFirst({ where: { userId } });

      if (!cart) {
        throw new DatabaseError("Cart not found", "NOT_FOUND", "carts");
      }

      const item = await tx.query.cartItems.findFirst({
        where: { id: input.cartItemId, cartId: cart.id },
      });

      if (!item) {
        throw new DatabaseError(
          "Cart item not found or does not belong to your cart",
          "NOT_FOUND",
          "cartItems"
        );
      }

      // cartItemAddons cascade-delete via FK
      await tx.delete(cartItems).where(eq(cartItems.id, item.id));

      return await loadCart(cart.id, userId, tx);
    }),

  clear: async (userId: string): Promise<CartOutput> =>
    await db.transaction(async (tx) => {
      const cart = await tx.query.carts.findFirst({ where: { userId } });

      if (!cart) {
        throw new DatabaseError("Cart not found", "NOT_FOUND", "carts");
      }

      // Deletes all cartItems (and their addons cascade)
      await tx.delete(cartItems).where(eq(cartItems.cartId, cart.id));

      return await loadCart(cart.id, userId, tx);
    }),
};
