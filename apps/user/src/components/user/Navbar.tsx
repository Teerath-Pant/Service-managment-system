import { authClient } from "@shared/lib/auth-client";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, ShoppingCart, User, X } from "lucide-react";
import { useState } from "react";
import ProfileMenu from "@/components/profile-menu";
import NotificationBell from "@shared/components/notification-bell";
import LocationSwitcher from "@/components/user/location-switcher";
import { useCart } from "@/hooks/use-cart";
import {
  DashboardDesktopNav,
  isDashboardPath,
} from "@/components/user/dashboard-nav";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/services-page", label: "Services" },
  { to: "/about-us", label: "About Us" },
  { to: "/partner", label: "Become a Partner" },
  { to: "/contact-us", label: "Contact Us" },
] as const;

export const Navbar = () => {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data, isPending } = authClient.useSession();
  const { totalCount } = useCart(data);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 w-full flex flex-col border-b border-gray-100 bg-white">
      {/* Main Navbar */}
      <nav className="py-3.5 sm:py-4">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center gap-3 sm:gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            {/* Logo */}
            <Link
              to="/"
              onClick={() => {
                setMobileMenuOpen(false);
              }}
              className="flex items-center space-x-2 shrink-0"
            >
              <span className="text-xl md:text-2xl font-extrabold text-[#1f2937] tracking-tight">
                Hov<span className="text-[#ff8c00]">isu</span>
              </span>
            </Link>

            {data && <LocationSwitcher />}
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((item) => {
              const active = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`whitespace-nowrap text-sm font-semibold transition-colors ${
                    active
                      ? "text-[#ff8c00]"
                      : "text-slate-600 hover:text-[#ff8c00]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center justify-self-end gap-2.5 sm:gap-4 shrink-0">
            {!isPending && !data && (
              <Link
                to="/login"
                search={{ redirect: location.pathname }}
                preload={false}
                className="inline-flex items-center justify-center rounded-full border-2 border-[#ff8c00] px-3.5 py-1.5 text-xs font-bold text-[#ff8c00] transition-colors hover:bg-[#ff8c00] hover:text-white"
              >
                Login
              </Link>
            )}

            {data && <NotificationBell />}

            <Link
              to="/cart"
              aria-label="Cart"
              className="text-[#1f2937] hover:text-[#ff8c00] transition-colors relative"
              activeProps={{ className: "text-[#ff8c00]" }}
            >
              <div className="relative">
                <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />
                {totalCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#ff8c00] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">
                    {totalCount}
                  </span>
                )}
              </div>
            </Link>

            {data && (
              <div className="relative">
                <button
                  type="button"
                  aria-label="Open profile menu"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setProfileMenuOpen(!profileMenuOpen);
                  }}
                  className="text-[#1f2937] hover:text-[#ff8c00] hover:cursor-pointer transition-colors flex items-center"
                >
                  {data.user.image !== null &&
                  data.user.image !== undefined &&
                  data.user.image !== "" ? (
                    <img
                      src={data.user.image}
                      alt={data.user.name}
                      className="h-8 w-8 object-cover rounded-full"
                    />
                  ) : (
                    <User
                      strokeWidth={1.5}
                      className="h-6 w-6 sm:h-7 sm:w-7 text-[#1f2937] hover:text-[#ff8c00] transition-colors"
                    />
                  )}
                </button>

                {profileMenuOpen && (
                  <ProfileMenu
                    setProfileMenuOpen={() => {
                      setProfileMenuOpen((prev) => !prev);
                    }}
                    data={data}
                  />
                )}
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                setProfileMenuOpen(false);
                setMobileMenuOpen((prev) => !prev);
              }}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#ff8c00]"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Links Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1">
          {NAV_LINKS.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => {
                  setMobileMenuOpen(false);
                }}
                className={`block rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-orange-50 text-[#ff8c00]"
                    : "text-slate-700 hover:bg-slate-50 hover:text-[#ff8c00]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      )}

      {data && isDashboardPath(location.pathname) && <DashboardDesktopNav />}
    </header>
  );
};

export default Navbar;
