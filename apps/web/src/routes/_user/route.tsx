import Footer from "@/components/user/Footer";
import Navbar from "@/components/user/Navbar";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { Toaster } from "@/components/ui/sonner";
import { authClient } from "@/lib/auth-client";

/* oxlint-disable typescript/only-throw-error */
export const Route = createFileRoute("/_user")({
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (session.data) {
      if (session.data.user.role === "admin") {
        throw redirect({ to: "/admin" });
      }
      if (session.data.user.role === "partner") {
        throw redirect({ to: "/partner" });
      }
    }
    return { session: session.data };
  },
  loader: ({ context: { session } }) => session,
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />
      <main className="grow flex flex-col">
        <Outlet />
      </main>
      <Footer />
      <Toaster richColors />
      <TanStackRouterDevtools position="bottom-left" />
      <ReactQueryDevtools position="bottom" buttonPosition="bottom-right" />
    </div>
  );
}
