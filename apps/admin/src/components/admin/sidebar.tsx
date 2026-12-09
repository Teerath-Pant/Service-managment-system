import { authClient } from "@shared/lib/auth-client";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  LogOut,
  Layers,
  Shapes,
  CalendarDays,
  MessageCircle,
  Briefcase,
  UserCircle,
  ChevronDown,
  ChevronRight,
  Users,
  LifeBuoy,
  ScrollText,
  Banknote,
  Wallet,
} from "lucide-react";
import { useState, useEffect } from "react";

type Props = { sidebarOpen: boolean; setSidebarOpen: (open: boolean) => void };

export default function AdminSidebar({ sidebarOpen, setSidebarOpen }: Props) {
  const [isUsersOpen, setIsUsersOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();

  const isUsersRouteActive =
    location.pathname.includes("/customers") ||
    location.pathname.includes("/providers");

  // Automatically keep the sub-menu open if the user is on a related page
  useEffect(() => {
    if (isUsersRouteActive) {
      setIsUsersOpen(true);
    }
  }, [location.pathname, isUsersRouteActive]);

  const handleSignOut = async () => {
    await authClient.signOut();
    void navigate({ to: "/login" });
  };

  let usersLinkClassName =
    "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]";
  if (isUsersRouteActive) {
    usersLinkClassName = isUsersOpen
      ? "text-[#ff8c00] font-medium"
      : "bg-orange-50 text-[#ff8c00] font-medium";
  }

  return (
    <>
      {sidebarOpen && (
        <div
          role="presentation"
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => {
            setSidebarOpen(false);
          }}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-white shadow-md z-30 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 flex flex-col ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="py-4 flex items-center px-6 border-b border-gray-100 flex-col">
          <h2 className="text-2xl font-extrabold text-[#1f2937] tracking-tight">
            Premium<span className="text-[#ff8c00]">Serve</span>
          </h2>
          <span className="text-sm px-6 w-full text-end md:text-md font-extrabold text-gray-600 tracking-tight">
            AdminPanel
          </span>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <Link
            to="/"
            activeOptions={{ exact: true }}
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <LayoutDashboard className="w-5 h-5 mr-3" /> Dashboard
          </Link>

          {/* Users Collapsible Menu */}
          <div>
            {/* <button
              onClick={() => {
                setIsUsersOpen(!isUsersOpen);
              }}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-lg transition-colors ${
                isUsersRouteActive && !isUsersOpen
                  ? "bg-orange-50 text-[#ff8c00] font-medium"
                  : isUsersOpen && isUsersRouteActive
                    ? "text-[#ff8c00] font-medium"
                    : "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]"
              }`}
            >
              <div className="flex items-center">
                <Users className="w-5 h-5 mr-3" /> <span>Users</span>
              </div>
              {isUsersOpen ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button> */}
            <button
              onClick={() => {
                setIsUsersOpen(!isUsersOpen);
              }}
              className={`flex items-center justify-between w-full px-4 py-3 rounded-lg transition-colors ${usersLinkClassName}`}
            >
              <div className="flex items-center">
                <Users className="w-5 h-5 mr-3" /> <span>Users</span>
              </div>
              {isUsersOpen ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>

            {isUsersOpen && (
              <div className="mt-1 ml-4 space-y-1 pl-4 border-l-2 border-gray-100 animate-in slide-in-from-top-2 duration-200">
                <Link
                  to="/customers"
                  className="flex items-center px-4 py-2 rounded-lg text-sm transition-colors"
                  inactiveProps={{
                    className:
                      "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
                  }}
                  activeProps={{
                    className: "bg-orange-50 text-[#ff8c00] font-medium",
                  }}
                >
                  <UserCircle className="w-4 h-4 mr-2" /> Customers
                </Link>
                <Link
                  to="/providers"
                  className="flex items-center px-4 py-2 rounded-lg text-sm transition-colors"
                  inactiveProps={{
                    className:
                      "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
                  }}
                  activeProps={{
                    className: "bg-orange-50 text-[#ff8c00] font-medium",
                  }}
                >
                  <Briefcase className="w-4 h-4 mr-2" /> Providers
                </Link>
              </div>
            )}
          </div>

          <Link
            to="/bookings"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <CalendarDays className="w-5 h-5 mr-3" /> Bookings
          </Link>

          <Link
            to="/payouts"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <Banknote className="w-5 h-5 mr-3" /> Partner Payouts
          </Link>

          <Link
            to="/wallet"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <Wallet className="w-5 h-5 mr-3" /> Wallet
          </Link>

          <Link
            to="/services"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <Layers className="w-5 h-5 mr-3" />
            All Services
          </Link>

          <Link
            to="/categories"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <Shapes className="w-5 h-5 mr-3" /> Categories
          </Link>

          {/* <Link
            to="/notifications"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <Bell className="w-5 h-5 mr-3" /> Notifications
          </Link> */}

          {/* <Link
            to="/content"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <FileText className="w-5 h-5 mr-3" /> Content
          </Link> */}

          <Link
            to="/coupons"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <MessageCircle className="w-5 h-5 mr-3" /> Coupons
          </Link>

          <Link
            to="/audit-logs"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <ScrollText className="w-5 h-5 mr-3" /> Audit logs
          </Link>

          <Link
            to="/support"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <LifeBuoy className="w-5 h-5 mr-3" /> Support
          </Link>

          {/* <Link
            to="/settings"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <Settings className="w-5 h-5 mr-3" /> Settings
          </Link> */}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={() => {
              void handleSignOut();
            }}
            className="flex items-center px-4 py-3 w-full text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00] transition-colors rounded-lg"
          >
            <LogOut className="w-5 h-5 mr-3" /> Logout
          </button>
        </div>
      </aside>
    </>
  );
}
