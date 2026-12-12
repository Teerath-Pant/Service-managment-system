import { createFileRoute } from "@tanstack/react-router";
import UserProfile from "@/components/user/user-profile";

export const Route = createFileRoute("/_user/_dashboard/profile")({
  component: RouteComponent,
});

function RouteComponent() {
  const { session } = Route.useRouteContext();
  return (
    <div>{session.user.role === "customer" && <UserProfile />}</div>
  );
}
