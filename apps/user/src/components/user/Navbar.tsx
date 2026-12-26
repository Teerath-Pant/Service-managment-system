import { BrandLogo } from "@shared/components/brand/brand-logo";
import { authClient } from "@shared/lib/auth-client";
import { partnerUrl } from "@shared/lib/urls";
import { Link, useLocation } from "@tanstack/react-router";
import { Menu, ShoppingCart, User, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react-sync";
import { useState } from "react";
import ProfileMenu from "@/components/profile-menu";
import NotificationBell from "@/components/user/notification-bell";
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
        <div className="max-w-375 mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center gap-3 sm:gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            {/* Logo */}
            <Link
              to="/"
              onClick={() => {
                setMobileMenuOpen(false);
              }}
              className="flex items-center space-x-2 shrink-0"
            >
              <BrandLogo height={30} className="block" />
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
                      ? "text-[#2B49F8]"
                      : "text-slate-600 hover:text-[#2B49F8]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center justify-self-end gap-2 sm:gap-2.5 xl:gap-3.5 shrink-0">
            {!isPending && !data && (
              <>
                <Link
                  to="/login"
                  search={{ redirect: location.pathname }}
                  preload={false}
                  className="inline-flex shrink-0 whitespace-nowrap items-center justify-center rounded-full bg-[#2B49F8] px-3.5 xl:px-4 py-1.5 text-xs font-bold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1E37D4]"
                >
                  Login
                </Link>
                <a
                  href={`${partnerUrl}/login`}
                  className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center justify-center rounded-full bg-[#FC7A1B] px-3.5 xl:px-4 py-1.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition-colors hover:bg-[#E0660D]"
                >
                  Partner Portal
                </a>
              </>
            )}

            {data && <NotificationBell />}

            <Link
              to="/cart"
              aria-label="Cart"
              className="text-[#1f2937] hover:text-[#2B49F8] transition-colors relative"
              activeProps={{ className: "text-[#2B49F8]" }}
            >
              <div className="relative">
                <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />
                {totalCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-[#FC7A1B] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">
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
                  className="text-[#1f2937] hover:text-[#2B49F8] hover:cursor-pointer transition-colors flex items-center"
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
                      className="h-6 w-6 sm:h-7 sm:w-7 text-[#1f2937] hover:text-[#2B49F8] transition-colors"
                    />
                  )}
                </button>

                <AnimatePresence>
                  {profileMenuOpen && (
                    <ProfileMenu
                      setProfileMenuOpen={() => {
                        setProfileMenuOpen((prev) => !prev);
                      }}
                      data={data}
                    />
                  )}
                </AnimatePresence>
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
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#2B49F8]"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Links Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden border-t border-slate-100 bg-white"
          >
            <div className="px-4 py-3 space-y-1">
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
                        ? "bg-blue-50 text-[#2B49F8]"
                        : "text-slate-700 hover:bg-slate-50 hover:text-[#2B49F8]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {!isPending && !data && (
                <div className="pt-2 border-t border-slate-100">
                  <a
                    href={`${partnerUrl}/login`}
                    onClick={() => {
                      setMobileMenuOpen(false);
                    }}
                    className="flex w-full items-center justify-center rounded-full bg-[#FC7A1B] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition-colors hover:bg-[#E0660D]"
                  >
                    Partner Portal
                  </a>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {data && isDashboardPath(location.pathname) && <DashboardDesktopNav />}
    </header>
  );
};

export default Navbar;
