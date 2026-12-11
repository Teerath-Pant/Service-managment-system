import { authClient } from "@shared/lib/auth-client";
import { Link, useLocation } from "@tanstack/react-router";
import { CalendarCheck, LifeBuoy, ShoppingCart, User } from "lucide-react";
import { useState } from "react";
import ProfileMenu from "@/components/profile-menu";
import NotificationBell from "@shared/components/notification-bell";
import LocationSwitcher from "@/components/user/location-switcher";
import { useCart } from "@/hooks/use-cart";

export const Navbar = () => {
  // const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const { data, isPending } = authClient.useSession();
  const { totalCount } = useCart(data);
  const location = useLocation();
  return (
    <header className="sticky top-0 z-50 w-full flex flex-col border-b border-gray-100 bg-white">
      {/* 2. Main Navbar */}
      <nav className="py-4">
        <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center gap-4 md:gap-8">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 shrink-0">
            <span className="text-xl md:text-2xl font-extrabold text-[#1f2937] tracking-tight">
              Hov<span className="text-[#ff8c00]">isu</span>
            </span>
          </Link>

          {data && <LocationSwitcher />}

          {/* Search Bar Container */}
          {/* <div className="flex-1 max-w-xl mx-auto relative hidden sm:block">
            <input
              type="text"
              placeholder="Search for Water Purifier, AC Repair..."
              className="w-full border-2 border-gray-200 rounded-full py-2.5 px-6 pr-12 focus:outline-none focus:border-[#ff8c00] transition-colors text-sm text-[#1f2937]"
            />
            <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#ff8c00] text-white p-2 rounded-full hover:bg-orange-600 transition-colors">
              <Search className="h-5 w-5" />
            </button>
          </div> */}

          <div className="flex items-center space-x-3 sm:space-x-6 shrink-0">
            {/* <button
              onClick={() => {
                setIsSearchOpen(true);
              }}
              className="sm:hidden bg-[#ff8c00] text-white p-2 rounded-full hover:bg-orange-600 transition-colors"
            >
              <Search className="h-5 w-5 sm:h-6 sm:w-6" />
            </button> */}

            {!isPending && !data && (
              <Link
                to="/login"
                search={{ redirect: location.pathname }}
                preload={false}
                className="text-[#1f2937] hover:text-[#ff8c00] transition-colors"
                activeProps={{ className: "text-[#ff8c00]" }}
              >
                <div className="flex flex-col items-center justify-center">
                  {/* <User className="h-5 w-5 sm:h-6 sm:w-6" /> */}
                  <span className="text-[10px] bg-transparent text-[#ff8c00] hover:bg-[#ff8c00] hover:text-white border-2 border-[#ff8c00] px-3 py-2 rounded-full  hidden sm:block sm:text-xs font-bold mt-1">
                    Login
                  </span>
                  <span className="text-[10px] bg-transparent text-[#ff8c00] hover:bg-[#ff8c00] hover:text-white border-2 border-[#ff8c00] px-3 py-2 rounded-full sm:hidden block sm:text-xs font-bold mt-1">
                    Login
                  </span>
                </div>
              </Link>
            )}

            {data && (
              <div className="relative">
                <button
                  onClick={() => {
                    setProfileMenuOpen(!profileMenuOpen);
                  }}
                  className="text-[#1f2937] hover:text-[#ff8c00] hover:cursor-pointer transition-colors"
                >
                  {data.user.image !== null && data.user.image !== undefined ? (
                    <img
                      src={data.user.image}
                      alt={data.user.name}
                      className="h-8 w-8 object-cover rounded-full"
                    />
                  ) : (
                    <User
                      strokeWidth={1.5}
                      className="h-6 w-6 sm:h-8 sm:w-8 text-[#1f2937] hover:text-[#ff8c00] transition-colors"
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

            {data && <NotificationBell />}

            {/* Cart Link with Badge */}
            <Link
              to="/cart"
              className="text-[#1f2937] hover:text-[#ff8c00] transition-colors relative"
              activeProps={{ className: "text-[#ff8c00]" }}
            >
              <div className="flex flex-col items-center justify-center">
                <div className="relative">
                  <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" />
                  <span className="absolute -top-1.5 -right-2 bg-[#ff8c00] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">
                    {totalCount ?? ""}
                  </span>
                </div>
              </div>
            </Link>
            <Link
              to="/booking"
              className="text-[#1f2937] hover:text-[#ff8c00] transition-colors relative"
              activeProps={{ className: "text-[#ff8c00]" }}
            >
              <div className="flex flex-col items-center justify-center">
                <div className="relative">
                  <CalendarCheck className="h-5 w-5 sm:h-6 sm:w-6" />
                  {/* <span className="absolute -top-1.5 -right-2 bg-[#ff8c00] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">
                    0
                  </span> */}
                </div>
              </div>
            </Link>
            <Link
              to="/support"
              aria-label="Help & support"
              className="text-[#1f2937] hover:text-[#ff8c00] transition-colors"
              activeProps={{ className: "text-[#ff8c00]" }}
            >
              <LifeBuoy className="h-5 w-5 sm:h-6 sm:w-6" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Search Drawer */}
      {/* {isSearchOpen && (
        <div
          onClick={() => {
            setIsSearchOpen(false);
          }}
          className="fixed inset-0 bg-[#cccccc8f] bg-opacity-50 z-50 flex justify-center items-start"
        >
          <div
          
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="bg-white w-full rounded-b-lg shadow-lg p-4 animate-slide-down"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#1f2937]">
                Search for Services
              </h3>
              <button
                onClick={() => {
                  setIsSearchOpen(false);
                }}
                className="text-gray-500 hover:text-gray-800"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g., AC repair, deep cleaning..."
                className="w-full border-2 border-gray-200 rounded-full py-2.5 px-6 pr-12 focus:outline-none focus:border-[#ff8c00] transition-colors text-sm text-[#1f2937]"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#ff8c00] text-white p-2 rounded-full hover:bg-orange-600 transition-colors">
                <Search className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4">
              <h4 className="text-sm font-semibold text-gray-500 mb-2">
                Suggestions
              </h4>
              <ul>
                <li className="p-2 rounded-md hover:bg-gray-100 cursor-pointer">
                  Appliance Repair
                </li>
                <li className="p-2 rounded-md hover:bg-gray-100 cursor-pointer">
                  House Cleaning
                </li>
                <li className="p-2 rounded-md hover:bg-gray-100 cursor-pointer">
                  Plumbing
                </li>
              </ul>
            </div>
          </div>
        </div>
      )} */}
      {/* {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex justify-center items-start">
          <button
            type="button"
            aria-label="Close search"
            onClick={() => {
              setIsSearchOpen(false);
            }}
            className="fixed inset-0 bg-[#cccccc8f] bg-opacity-50 cursor-default"
          />

          <div className="relative bg-white w-full rounded-b-lg shadow-lg p-4 animate-slide-down">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-[#1f2937]">
                Search for Services
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen(false);
                }}
                className="text-gray-500 hover:text-gray-800"
                aria-label="Close search"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                placeholder="e.g., AC repair, deep cleaning..."
                className="w-full border-2 border-gray-200 rounded-full py-2.5 px-6 pr-12 focus:outline-none focus:border-[#ff8c00] transition-colors text-sm text-[#1f2937]"
              />
              <button
                type="button"
                aria-label="Search"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#ff8c00] text-white p-2 rounded-full hover:bg-orange-600 transition-colors"
              >
                <Search className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4">
              <h4 className="text-sm font-semibold text-gray-500 mb-2">
                Suggestions
              </h4>
              <ul>
                <li className="p-2 rounded-md hover:bg-gray-100 cursor-pointer">
                  Appliance Repair
                </li>
                <li className="p-2 rounded-md hover:bg-gray-100 cursor-pointer">
                  House Cleaning
                </li>
                <li className="p-2 rounded-md hover:bg-gray-100 cursor-pointer">
                  Plumbing
                </li>
              </ul>
            </div>
          </div>
        </div>
      )} */}
    </header>
  );
};

export default Navbar;
