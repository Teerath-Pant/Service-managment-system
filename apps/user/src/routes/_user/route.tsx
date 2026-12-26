import Footer from "@/components/user/Footer";
import Navbar from "@/components/user/Navbar";
import FeedbackPrompt from "@/components/review/feedback-prompt";
import RealtimeConnection from "@shared/components/realtime-connection";
import { createFileRoute, Outlet, useLocation } from "@tanstack/react-router";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { Toaster } from "@shared/components/ui/sonner";
import { authClient } from "@shared/lib/auth-client";
import { MotionConfig } from "motion/react-sync";
import { isDashboardPath } from "@/components/user/dashboard-nav";

export const Route = createFileRoute("/_user")({
  beforeLoad: async () => {
    const session = await authClient.getSession();
    return {
      session: session.data?.user.role === "customer" ? session.data : null,
    };
  },
  loader: ({ context: { session } }) => session,
  component: RouteComponent,
});

function RouteComponent() {
  const { pathname } = useLocation();
  const dashboardPadding = isDashboardPath(pathname) ? "pb-16 md:pb-0" : "";

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`min-h-screen bg-gray-50 flex flex-col font-sans ${dashboardPadding}`}
      >
        <Navbar />
        <main className="min-h-[calc(100svh-4.5rem)] grow flex flex-col">
          <Outlet />
        </main>
        <Footer />
        <FeedbackPrompt />
        <RealtimeConnection />
        <Toaster richColors />
        <TanStackRouterDevtools position="bottom-left" />
        <ReactQueryDevtools position="bottom" buttonPosition="bottom-right" />
      </div>
    </MotionConfig>
  );
}
