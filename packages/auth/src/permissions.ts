import { Role } from "@repo/shared/enums";

import type { User } from "./types";

export function hasRole(role: Role, allowed: Role[]) {
  return allowed.includes(role);
}

export function isAdmin(user: User) {
  return user.role === Role.admin;
}

export function isPartner(user: User) {
  return user.role === Role.partner;
}

export function isCustomer(user: User) {
  return user.role === Role.customer;
}
