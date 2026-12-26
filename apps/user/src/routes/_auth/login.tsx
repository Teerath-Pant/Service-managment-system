import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import LoginPage from "@shared/components/auth/login-page";

export const Route = createFileRoute("/_auth/login")({
  validateSearch: z.object({ redirect: z.string().optional() }),
  component: Login,
});

function Login() {
  const { redirect } = Route.useSearch();
  return <LoginPage redirect={redirect} defaultRedirect="/services-page" homeTo="/"
      prompt={
        <p className="text-slate-500 text-sm mt-2">
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            className="font-semibold text-blue-700 hover:text-blue-700"
          >
            Create one now
          </Link>
        </p>
      } />;
}
