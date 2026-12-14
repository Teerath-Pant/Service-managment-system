import { Link, useLocation } from "@tanstack/react-router";
import { CalendarCheck, LifeBuoy, User, Wallet } from "lucide-react";

const DASHBOARD_ITEMS = [
  { to: "/booking", label: "Bookings", icon: CalendarCheck },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/wallet", label: "Wallet", icon: Wallet },
  { to: "/support", label: "Support", icon: LifeBuoy },
] as const;

const DASHBOARD_PATHS = new Set<string>(
  DASHBOARD_ITEMS.map((item) => item.to),
);

export const isDashboardPath = (pathname: string): boolean =>
  DASHBOARD_PATHS.has(pathname);

/** Desktop secondary navbar shown directly beneath the main navbar inside the dashboard panel. */
export const DashboardDesktopNav = () => {
  const { pathname } = useLocation();

  return (
    <div className="hidden md:block border-t border-slate-100 bg-white">
      <div className="relative max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <nav
          aria-label="Dashboard navigation"
          className="flex items-center justify-center gap-6"
        >
          {DASHBOARD_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`inline-flex items-center gap-2 border-b-2 px-1 py-3 text-xs font-bold outline-none focus-visible:ring-2 focus-visible:ring-[#ff8c00]/30 transition-colors ${
                  active
                    ? "border-[#ff8c00] text-[#ff8c00]"
                    : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-900"
                }`}
              >
                <Icon size={15} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <Link
          to="/"
          hash="our-services"
          className="absolute right-4 sm:right-6 lg:right-8 text-xs font-semibold text-slate-500 transition hover:text-[#ff8c00]"
        >
          Browse Services →
        </Link>
      </div>
    </div>
  );
};

/** Fixed bottom mobile navigation bar for dashboard sections on small screens. */
export const DashboardMobileNav = () => {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Mobile dashboard navigation"
      className="fixed bottom-0 inset-x-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.06)] md:hidden"
    >
      <div className="mx-auto grid h-16 max-w-lg grid-cols-4 px-2">
        {DASHBOARD_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = pathname === to;
          return (
            <Link
              key={to}
              to={to}
              className={`relative flex flex-col items-center justify-center gap-1 rounded-xl text-[11px] font-bold transition ${
                active ? "text-[#ff8c00]" : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#ff8c00]" />
              )}
              <span
                className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                  active ? "bg-orange-50 text-[#ff8c00]" : ""
                }`}
              >
                <Icon size={18} />
              </span>
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
