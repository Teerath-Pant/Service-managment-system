import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import ResetPasswordPage from "@shared/components/auth/reset-password-page";

// better-auth redirects here with ?token=... (valid) or ?error=INVALID_TOKEN.
export const Route = createFileRoute("/_auth/reset-password")({
  validateSearch: z.object({
    token: z.string().optional(),
    error: z.string().optional(),
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { token, error } = Route.useSearch();
  return <ResetPasswordPage token={token} linkError={error} />;
}
