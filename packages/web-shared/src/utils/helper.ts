import { authClient } from "@shared/lib/auth-client";
import { Navigate } from "@tanstack/react-router";

export const goToSection = (id: string) => {
  document.querySelector<HTMLElement>(`#${CSS.escape(id)}`)?.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
};

export const signOut = async () => {
  await authClient.signOut();
  Navigate({ to: "/" });
};
