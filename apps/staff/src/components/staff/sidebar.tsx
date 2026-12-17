import { StaffPermission } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Briefcase,
  CalendarDays,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Megaphone,
  Shapes,
  ShieldCheck,
  Ticket,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { useStaffContext } from "@/hooks/use-staff-context";
import { signOutStaff } from "@/lib/staff-auth";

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

export default function StaffSidebar({ sidebarOpen, setSidebarOpen }: Props) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { staff, hasPermission } = useStaffContext();

  const unreadQuery = useQuery(
    rpc.notifications.unreadCount.queryOptions({
      refetchInterval: pollEvery(30_000),
    }),
  );
  const unreadCount = unreadQuery.data?.count ?? 0;

  const canBookings = hasPermission(StaffPermission.manage_bookings);
  const canPartners = hasPermission(
    StaffPermission.manage_partners,
    StaffPermission.verify_partners,
  );
  const canCustomers = hasPermission(StaffPermission.manage_customers);
  const canSupport = hasPermission(StaffPermission.manage_support);
  // The catalog (categories, services, packages) belongs to the admin and the
  // franchise owner. Staff run banners and coupons.
  const canServices = false;
  const canBanners = hasPermission(StaffPermission.manage_banners);
  const canCoupons = hasPermission(StaffPermission.manage_coupons);
  const showCatalogSection = canServices || canBanners || canCoupons;

  const handleSignOut = async () => {
    await signOutStaff();
    queryClient.clear();
    toast.success("Signed out");
    void navigate({ to: "/login" });
  };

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
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold leading-none tracking-tight text-slate-900">
                Premium<span className="text-[#ff8c00]">Serve</span>
              </h2>
              <p className="mt-1 truncate text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                {staff?.designation ?? "Staff Panel"}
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

          {canBookings && (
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
          )}

          {canPartners && (
            <Link
              to="/partners"
              onClick={() => {
                setSidebarOpen(false);
              }}
              className={navLinkBase}
              inactiveProps={{ className: navInactive }}
              activeProps={{ className: navActive }}
            >
              <Briefcase className="h-4.5 w-4.5 shrink-0" />
              <span>Partners</span>
            </Link>
          )}

          {canCustomers && (
            <Link
              to="/customers"
              onClick={() => {
                setSidebarOpen(false);
              }}
              className={navLinkBase}
              inactiveProps={{ className: navInactive }}
              activeProps={{ className: navActive }}
            >
              <Users className="h-4.5 w-4.5 shrink-0" />
              <span>Customers</span>
            </Link>
          )}

          {canSupport && (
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
          )}

          {showCatalogSection && (
            <div className="pt-3">
              <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                Catalog &amp; Marketing
              </p>
            </div>
          )}

          {canServices && (
            <>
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
                to="/services"
                onClick={() => {
                  setSidebarOpen(false);
                }}
                className={navLinkBase}
                inactiveProps={{ className: navInactive }}
                activeProps={{ className: navActive }}
              >
                <Layers className="h-4.5 w-4.5 shrink-0" />
                <span>Services</span>
              </Link>
            </>
          )}

          {canBanners && (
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
          )}

          {canCoupons && (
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
          )}

          <div className="pt-3">
            <p className="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
              Alerts
            </p>
          </div>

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
        </nav>

        <div className="shrink-0 border-t border-slate-100 p-3.5">
          <button
            type="button"
            onClick={() => {
              void handleSignOut();
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4.5 w-4.5 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
