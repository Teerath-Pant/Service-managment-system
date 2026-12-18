import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import LoginPage from "@shared/components/auth/login-page";

export const Route = createFileRoute("/_auth/login")({
  validateSearch: z.object({ redirect: z.string().optional() }),
  component: Login,
});

function Login() {
  const { redirect } = Route.useSearch();
  return <LoginPage redirect={redirect} audience="admin" />;
}
