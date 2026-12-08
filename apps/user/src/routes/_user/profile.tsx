// import PartnerProfile from "@/components/partner/PartnerProfile";
import UserProfile from "@/components/user/user-profile";
import { authClient } from "@shared/lib/auth-client";
import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_user/profile")({
  beforeLoad: async ({location}) => {
    const session = await authClient.getSession();
    if (!session.data) {
      //   oxlint-disable-next-line typescript/only-throw-error
      throw redirect({
        to: "/login",
        search: { redirect: location.href },
      });
    }
    return { session: session.data };
  },
  loader: ({ context: { session } }) => session,
  component: RouteComponent,
});

function RouteComponent() {
  const session = Route.useLoaderData();
  return (
    <div>
      {session.user.role === "customer" && <UserProfile />}
    </div>
  );
}
