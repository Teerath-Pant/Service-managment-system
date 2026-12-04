// lib/navigate-to-login.ts
import { useLocation, useNavigate } from "@tanstack/react-router";

export function useLoginRedirect() {
  const location = useLocation();
  const navigate = useNavigate();

  return async () => {
    await navigate({ to: "/login", search: { redirect: location.href } });
  };
}
