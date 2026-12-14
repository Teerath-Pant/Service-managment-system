import { pollEvery } from "@shared/lib/smart-polling";
import { useState } from "react";
import { useIsFetching, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "@tanstack/react-router";
import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";
import { Bell, Menu, RefreshCw, Shield } from "lucide-react";

type Props = {
  setSidebarOpen: (open: boolean) => void;
  onOpenNotifications: () => void;
};

function getActivePageQueryKeys(pathname: string) {
  if (pathname === "/") {
    return [
      rpc.dashboard.key(),
      rpc.adminWallet.summary.key(),
      rpc.bookings.listAll.key(),
      rpc.services.packages.list.key(),
      rpc.services.categories.list.key(),
    ];
  }
  if (pathname.startsWith("/customers")) {
    return [rpc.customerProfiles.key()];
  }
  if (pathname.startsWith("/providers")) {
    return [rpc.partners.profile.key(), rpc.reviews.key()];
  }
  if (pathname.startsWith("/bookings")) {
    return [rpc.bookings.key()];
  }
  if (pathname.startsWith("/payouts")) {
    return [rpc.payouts.key()];
  }
  if (pathname.startsWith("/wallet")) {
    return [rpc.adminWallet.key()];
  }
  if (pathname.startsWith("/services") || pathname.startsWith("/service/")) {
    return [rpc.services.packages.key()];
  }
  if (
    pathname.startsWith("/categories") ||
    pathname.startsWith("/category/") ||
    pathname.startsWith("/subcategory/")
  ) {
    return [rpc.services.key()];
  }
  if (pathname.startsWith("/coupons")) {
    return [rpc.coupons.key()];
  }
  if (pathname.startsWith("/notifications")) {
    return [rpc.notifications.key()];
  }
  if (pathname.startsWith("/audit-logs")) {
    return [rpc.audit.key()];
  }
  if (pathname.startsWith("/support")) {
    return [rpc.support.key()];
  }
  return [];
}

export default function AdminHeader({
  setSidebarOpen,
  onOpenNotifications,
}: Props) {
  const { data } = authClient.useSession();
  const userName = data?.user?.name ?? "Admin";

  const queryClient = useQueryClient();
  const location = useLocation();
  const isFetching = useIsFetching();
  const [refreshing, setRefreshing] = useState(false);

  const unreadQuery = useQuery(
    rpc.notifications.unreadCount.queryOptions({ refetchInterval: pollEvery(30_000) }),
  );
  const unreadCount = unreadQuery.data?.count ?? 0;

  const handleRefreshPage = async () => {
    setRefreshing(true);
    try {
      const keys = getActivePageQueryKeys(location.pathname);
      await (keys.length === 0
        ? queryClient.invalidateQueries({ type: "active" })
        : Promise.all(
            keys.map(async (queryKey) => {
              await queryClient.invalidateQueries({ queryKey });
            }),
          ));
    } finally {
      setRefreshing(false);
    }
  };

  const spinning = refreshing || isFetching > 0;

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-7">
      <div className="flex items-center">
        <button
          type="button"
          aria-label="Open navigation"
          className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#ff8c00] lg:hidden"
          onClick={() => {
            setSidebarOpen(true);
          }}
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => {
            void handleRefreshPage();
          }}
          disabled={refreshing}
          title="Refresh current page"
          aria-label="Refresh current page"
          className="rounded-xl border border-slate-200/80 bg-white p-2 text-slate-600 shadow-xs transition-colors hover:border-orange-200 hover:bg-orange-50/70 hover:text-[#e67300] disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${spinning ? "animate-spin text-[#ff8c00]" : ""}`}
          />
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={`Notifications, ${unreadCount} unread`}
          className="relative rounded-xl border border-slate-200/80 bg-white p-2 text-slate-600 shadow-xs transition-colors hover:border-orange-200 hover:bg-orange-50/70 hover:text-[#e67300]"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 rounded-full border-2 border-white bg-[#ff8c00] px-1.5 py-0.5 text-[9px] font-bold leading-none text-white tabular-nums">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        <div className="h-6 w-px bg-slate-200" />
        <div className="flex items-center gap-2.5 rounded-full border border-slate-200/80 bg-slate-50/70 py-1 pr-3 pl-1.5">
          <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-linear-to-br from-[#ff8c00] to-amber-500 text-xs font-bold text-white shadow-xs">
            {data?.user?.image !== null && data?.user?.image !== undefined ? (
              <img
                src={data.user.image}
                alt={userName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{userName.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-bold leading-none text-slate-800">
              {userName}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-semibold text-slate-400">
              <Shield className="h-2.5 w-2.5 text-[#ff8c00]" />
              Administrator
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
