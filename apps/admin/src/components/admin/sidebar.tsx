import { pollEvery } from "@shared/lib/smart-polling";
import { authClient } from "@shared/lib/auth-client";
import { rpc } from "@shared/lib/rpc";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Briefcase,
  Building2,
  Banknote,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Megaphone,
  ScrollText,
  Shapes,
  ShieldCheck,
  Ticket,
  UserCircle,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";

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

export default function AdminSidebar({ sidebarOpen, setSidebarOpen }: Props) {
  const location = useLocation();
  const navigate = useNavigate();

  const isUsersRouteActive =
    location.pathname.includes("/customers") ||
    location.pathname.includes("/providers");

  const [isUsersOpen, setIsUsersOpen] = useState(isUsersRouteActive);

  const unreadQuery = useQuery(
    rpc.notifications.unreadCount.queryOptions({ refetchInterval: pollEvery(30_000) }),
  );
  const unreadCount = unreadQuery.data?.count ?? 0;

  const handleSignOut = async () => {
    await authClient.signOut();
    void navigate({ to: "/login" });
  };

  let usersLinkClassName = navInactive;
  if (isUsersRouteActive) {
    usersLinkClassName = isUsersOpen
      ? "text-[#e67300] bg-orange-50/50"
      : navActive;
  }

  return (
    <>
      {sidebarOpen && (
        <div
          role="presentation"
          className="fixed inset-0 z-20 bg-slate-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => {
            setSidebarOpen(false);
          }}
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
              <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold leading-none tracking-tight text-slate-900">
                Premium<span className="text-[#ff8c00]">Serve</span>
              </h2>
              <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Admin Panel
              </p>
            </div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3.5 py-4">
          <Link
            to="/"
            onClick={() => {
              setSidebarOpen(false);
            }}
            activeOptions={{ exact: true }}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <LayoutDashboard className="h-4.5 w-4.5 shrink-0" />
            <span>Dashboard</span>
          </Link>

          <div>
            <button
              type="button"
              onClick={() => {
                setIsUsersOpen(!isUsersOpen);
              }}
              className={`${navLinkBase} w-full justify-between ${usersLinkClassName}`}
            >
              <span className="flex items-center gap-3">
                <Users className="h-4.5 w-4.5 shrink-0" />
                <span>Users</span>
              </span>
              {isUsersOpen ? (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronRight className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {isUsersOpen && (
              <div className="mt-1 ml-4 space-y-1 border-l-2 border-slate-100 pl-3">
                <Link
                  to="/customers"
                  onClick={() => {
                    setSidebarOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors"
                  inactiveProps={{
                    className:
                      "text-slate-500 hover:bg-slate-100/80 hover:text-slate-900",
                  }}
                  activeProps={{
                    className: "bg-orange-50 text-[#e67300]",
                  }}
                >
                  <UserCircle className="h-4 w-4 shrink-0" />
                  <span>Customers</span>
                </Link>
                <Link
                  to="/providers"
                  onClick={() => {
                    setSidebarOpen(false);
                  }}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors"
                  inactiveProps={{
                    className:
                      "text-slate-500 hover:bg-slate-100/80 hover:text-slate-900",
                  }}
                  activeProps={{
                    className: "bg-orange-50 text-[#e67300]",
                  }}
                >
                  <Briefcase className="h-4 w-4 shrink-0" />
                  <span>Providers</span>
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/franchises"
            onClick={() => {
              setSidebarOpen(false);
            }}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Building2 className="h-4.5 w-4.5 shrink-0" />
            <span>Franchises</span>
          </Link>

          <Link
            to="/bookings"
            onClick={() => {
              setSidebarOpen(false);
            }}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <CalendarDays className="h-4.5 w-4.5 shrink-0" />
            <span>Bookings</span>
          </Link>

          <Link
            to="/payouts"
            onClick={() => {
              setSidebarOpen(false);
            }}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Banknote className="h-4.5 w-4.5 shrink-0" />
            <span>Partner Payouts</span>
          </Link>

          <Link
            to="/wallet"
            onClick={() => {
              setSidebarOpen(false);
            }}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Wallet className="h-4.5 w-4.5 shrink-0" />
            <span>Wallet</span>
          </Link>

          <Link
            to="/services"
            onClick={() => {
              setSidebarOpen(false);
            }}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Layers className="h-4.5 w-4.5 shrink-0" />
            <span>All Services</span>
          </Link>

          <Link
            to="/categories"
            onClick={() => {
              setSidebarOpen(false);
            }}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Shapes className="h-4.5 w-4.5 shrink-0" />
            <span>Categories</span>
          </Link>

          <Link
            to="/banners"
            onClick={() => {
              setSidebarOpen(false);
            }}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Megaphone className="h-4.5 w-4.5 shrink-0" />
            <span>Banners</span>
          </Link>

          <Link
            to="/coupons"
            onClick={() => {
              setSidebarOpen(false);
            }}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <Ticket className="h-4.5 w-4.5 shrink-0" />
            <span>Coupons</span>
          </Link>

          <Link
            to="/notifications"
            onClick={() => {
              setSidebarOpen(false);
            }}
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
            to="/audit-logs"
            onClick={() => {
              setSidebarOpen(false);
            }}
            className={navLinkBase}
            inactiveProps={{ className: navInactive }}
            activeProps={{ className: navActive }}
          >
            <ScrollText className="h-4.5 w-4.5 shrink-0" />
            <span>Audit logs</span>
          </Link>

          <Link
            to="/support"
            onClick={() => {
              setSidebarOpen(false);
            }}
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
