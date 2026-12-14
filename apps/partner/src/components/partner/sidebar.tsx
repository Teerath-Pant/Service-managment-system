import { pollEvery } from "@shared/lib/smart-polling";
import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Briefcase,
  CalendarDays,
  Clock3,
  Landmark,
  Layers,
  LifeBuoy,
  LogOut,
  MapPin,
  Star,
  UserCircle,
  Wallet,
} from "lucide-react";

type Props = {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
};

const navLinkBase =
  "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-150";
const navInactive =
  "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900";
const navActive =
  "bg-orange-50/90 text-[#e67300] ring-1 ring-orange-200/70 shadow-[0_1px_2px_rgba(249,115,22,0.08)]";

export default function ProviderSidebar({
  sidebarOpen,
  setSidebarOpen,
}: Props) {
  const navigate = useNavigate();
  const unreadQuery = useQuery(
    rpc.notifications.unreadCount.queryOptions({ refetchInterval: pollEvery(30_000) }),
  );
  const unreadCount = unreadQuery.data?.count ?? 0;

  const handleSignOut = async () => {
    await authClient.signOut();
    void navigate({ to: "/login" });
  };

  const closeMobile = () => {
    setSidebarOpen(false);
  };

  return (
    <>
      {sidebarOpen && (
        <div
          role="presentation"
          className="fixed inset-0 z-20 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={closeMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200/80 bg-white transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 shrink-0 items-center border-b border-slate-100 px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-[#ff8c00] to-amber-500 text-white shadow-sm shadow-orange-500/25">
              <Briefcase className="h-4.5 w-4.5" strokeWidth={2.2} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold leading-none tracking-tight text-slate-900">
                Premium<span className="text-[#ff8c00]">Serve</span>
              </h2>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Partner Panel
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3.5 py-4">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            onClick={closeMobile}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <UserCircle className="h-4.5 w-4.5 shrink-0" />
            <span>Profile</span>
          </Link>

          <Link
            to="/bookings"
            onClick={closeMobile}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <CalendarDays className="h-4.5 w-4.5 shrink-0" />
            <span>My Jobs</span>
          </Link>

          <Link
            to="/services"
            onClick={closeMobile}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Layers className="h-4.5 w-4.5 shrink-0" />
            <span>Services</span>
          </Link>

          <Link
            to="/wallet"
            onClick={closeMobile}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Wallet className="h-4.5 w-4.5 shrink-0" />
            <span>My Wallet</span>
          </Link>

          <Link
            to="/bank-account"
            onClick={closeMobile}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Landmark className="h-4.5 w-4.5 shrink-0" />
            <span>Bank Accounts</span>
          </Link>

          <Link
            to="/time-schedule"
            onClick={closeMobile}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Clock3 className="h-4.5 w-4.5 shrink-0" />
            <span>Time Schedule</span>
          </Link>

          <Link
            to="/address"
            onClick={closeMobile}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <MapPin className="h-4.5 w-4.5 shrink-0" />
            <span>Addresses</span>
          </Link>

          <Link
            to="/reviews"
            onClick={closeMobile}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Star className="h-4.5 w-4.5 shrink-0" />
            <span>Reviews</span>
          </Link>

          <Link
            to="/notifications"
            onClick={closeMobile}
            className={`${navLinkBase} justify-between`}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <span className="flex items-center gap-3">
              <Bell className="h-4.5 w-4.5 shrink-0" />
              <span>Notifications</span>
            </span>
            {unreadCount > 0 && (
              <span className="rounded-full bg-[#ff8c00] px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>

          <Link
            to="/support"
            onClick={closeMobile}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <LifeBuoy className="h-4.5 w-4.5 shrink-0" />
            <span>Support</span>
          </Link>
        </nav>

        <div className="border-t border-slate-100 p-3.5">
          <button
            type="button"
            onClick={() => {
              void handleSignOut();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
