import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";
import {
  useIsFetching,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { Building2, LogOut, Menu, RefreshCw, Settings } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { signOutFranchise } from "@/lib/franchise-auth";

type Props = {
  setSidebarOpen: (open: boolean) => void;
};

export function FranchiseHeader({ setSidebarOpen }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isFetching = useIsFetching();
  const [refreshing, setRefreshing] = useState(false);

  const { data: sessionData } = authClient.useSession();
  const franchiseQuery = useQuery(rpc.franchises.getMy.queryOptions());

  const accountLabel =
    sessionData?.user.name ?? sessionData?.user.email ?? "Franchise Operator";
  const franchiseLabel = franchiseQuery.data
    ? `${franchiseQuery.data.name} · ${franchiseQuery.data.city}`
    : "Franchise Operations";

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await queryClient.invalidateQueries({ type: "active" });
      toast.info("Workspace views refreshed");
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = async () => {
    await signOutFranchise();
    queryClient.clear();
    toast.success("Signed out");
    void navigate({ to: "/login" });
  };

  const spinning = refreshing || isFetching > 0;

  return (
    <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md sm:px-7">
      <div className="flex items-center gap-3">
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
        <div className="hidden items-center gap-2 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-1.5 sm:flex">
          <Building2 className="h-3.5 w-3.5 text-[#ff8c00]" />
          <span className="max-w-60 truncate text-xs font-bold text-slate-700">
            {franchiseLabel}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={() => {
            void handleRefresh();
          }}
          disabled={refreshing}
          title="Refresh current view"
          aria-label="Refresh current view"
          className="rounded-xl border border-slate-200/80 bg-white p-2 text-slate-600 shadow-xs transition-colors hover:border-orange-200 hover:bg-orange-50/70 hover:text-[#e67300] disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${spinning ? "animate-spin text-[#ff8c00]" : ""}`}
          />
        </button>

        <Link
          to="/settings"
          title="Profile & Settings"
          aria-label="Profile & Settings"
          className="rounded-xl border border-slate-200/80 bg-white p-2 text-slate-600 shadow-xs transition-colors hover:border-orange-200 hover:bg-orange-50/70 hover:text-[#e67300]"
        >
          <Settings className="h-4 w-4" />
        </Link>

        <div className="hidden items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-1.5 md:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span className="max-w-44 truncate text-xs font-semibold text-slate-700">
            {accountLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            void handleLogout();
          }}
          aria-label="Sign out"
          title="Sign out"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-xs transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
