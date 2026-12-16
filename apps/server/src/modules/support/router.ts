import { Role, StaffPermission } from "@repo/shared/enums";

import { NotificationEvents } from "@/modules/notifications/events";
import { o } from "@/rpc";
import {
  operatorProcedure,
  protectedProcedure,
  resolveOperatorFranchiseId,
} from "@/rpc/procedures";

import { SupportService } from "./service";
import type { Actor } from "./service";

const manageSupport = operatorProcedure(StaffPermission.manage_support);

const OPERATOR_ROLES: string[] = [Role.admin, Role.franchise, Role.staff];

const actorOf = async (user: {
  id: string;
  role?: string | null;
}): Promise<Actor> => {
  const role = user.role ?? "";
  const isOperator = OPERATOR_ROLES.includes(role);
  return {
    id: user.id,
    isAdmin: role === Role.admin,
    isOperator,
    // Owner/staff: apna franchise (permission, active checks ke saath).
    // Admin aur baaki: undefined.
    franchiseId: isOperator
      ? await resolveOperatorFranchiseId(user.id, role, [
          StaffPermission.manage_support,
        ])
      : undefined,
  };
};

export const supportRouter = o.support.router({
  // Customer / partner (owner/staff apne franchise ke tickets bhi padh/reply kar sakte hain)
  create: protectedProcedure.support.create.handler(
    async ({ input, context }) => {
      const ticket = await SupportService.create(
        input,
        await actorOf(context.user)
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
      await SupportService.get(input.id, await actorOf(context.user))
  ),

  reply: protectedProcedure.support.reply.handler(
    async ({ input, context }) => {
      const actor = await actorOf(context.user);
      const message = await SupportService.reply(input, actor);
      void NotificationEvents.ticketReplied(input.ticketId, actor.isOperator);
      return message;
    }
  ),

  close: protectedProcedure.support.close.handler(
    async ({ input, context }) =>
      await SupportService.close(input.id, await actorOf(context.user))
  ),

  // Admin / Franchise / Staff
  listAll: manageSupport.support.listAll.handler(
    async ({ input, context }) =>
      await SupportService.listAll(input, await actorOf(context.user))
  ),

  update: manageSupport.support.update.handler(async ({ input, context }) => {
    const ticket = await SupportService.update(
      input,
      await actorOf(context.user)
    );
    if (input.status !== undefined) {
      void NotificationEvents.ticketStatusChanged(ticket.id);
    }
    return ticket;
  }),
});