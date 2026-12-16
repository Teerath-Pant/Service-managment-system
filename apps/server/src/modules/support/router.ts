import { Role, StaffPermission } from "@repo/shared/enums";

import { NotificationEvents } from "@/modules/notifications/events";
import { o } from "@/rpc";
import { operatorProcedure, protectedProcedure } from "@/rpc/procedures";

import { SupportService } from "./service";
import type { Actor } from "./service";

const manageSupport = operatorProcedure(StaffPermission.manage_support);

const actorOf = (user: { id: string; role?: string | null }): Actor => ({
  id: user.id,
  isAdmin:
    user.role === Role.admin ||
    user.role === Role.franchise ||
    user.role === Role.staff,
});

export const supportRouter = o.support.router({
  // Customer / partner (admin may also read and reply to any ticket)
  create: protectedProcedure.support.create.handler(
    async ({ input, context }) => {
      const ticket = await SupportService.create(
        input,
        actorOf(context.user)
      );
      void NotificationEvents.ticketCreated(ticket.id);
      return ticket;
    }
  ),

  listMine: protectedProcedure.support.listMine.handler(
    async ({ input, context }) =>
      await SupportService.listMine(input, context.user.id)
  ),

  get: protectedProcedure.support.get.handler(
    async ({ input, context }) =>
      await SupportService.get(input.id, actorOf(context.user))
  ),

  reply: protectedProcedure.support.reply.handler(
    async ({ input, context }) => {
      const message = await SupportService.reply(
        input,
        actorOf(context.user)
      );
      void NotificationEvents.ticketReplied(
        input.ticketId,
        actorOf(context.user).isAdmin
      );
      return message;
    }
  ),

  close: protectedProcedure.support.close.handler(
    async ({ input, context }) =>
      await SupportService.close(input.id, actorOf(context.user))
  ),

  // Admin / Franchise / Staff
  listAll: manageSupport.support.listAll.handler(
    async ({ input }) => await SupportService.listAll(input)
  ),

  update: manageSupport.support.update.handler(async ({ input }) => {
    const ticket = await SupportService.update(input);
    if (input.status !== undefined) {
      void NotificationEvents.ticketStatusChanged(ticket.id);
    }
    return ticket;
  }),
});
