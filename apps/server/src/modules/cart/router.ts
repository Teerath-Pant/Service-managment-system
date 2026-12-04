import { o } from "@/rpc";
import { protectedProcedure } from "@/rpc/procedures";

import { CartService } from "./service";

export const cartRouter = o.cart.router({
  get: protectedProcedure.cart.get.handler(
    async ({ context }) => await CartService.get(context.user.id)
  ),

  addItem: protectedProcedure.cart.addItem.handler(
    async ({ input, context }) =>
      await CartService.addItem(input, context.user.id)
  ),

  updateItem: protectedProcedure.cart.updateItem.handler(
    async ({ input, context }) =>
      await CartService.updateItem(input, context.user.id)
  ),

  removeItem: protectedProcedure.cart.removeItem.handler(
    async ({ input, context }) =>
      await CartService.removeItem(input, context.user.id)
  ),

  clear: protectedProcedure.cart.clear.handler(
    async ({ context }) => await CartService.clear(context.user.id)
  ),
});
