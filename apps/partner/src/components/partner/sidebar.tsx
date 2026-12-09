import { authClient } from "@shared/lib/auth-client";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Layers,
  UserCircle,
  LogOut,
  Landmark,
  Clock3,
  Map,
  CalendarDays,
  LifeBuoy,
  Wallet,
} from "lucide-react";

type Props = {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
};

export default function ProviderSidebar({
  sidebarOpen,
  setSidebarOpen,
}: Props) {
  const navigate = useNavigate();
  const handleSignOut = async () => {
    await authClient.signOut();
    void navigate({ to: "/login" });
  };
  return (
    <>
      {sidebarOpen && (
        <div
          role="presentation"
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => {setSidebarOpen(false)}}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-white shadow-md z-30 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 flex flex-col ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="py-4 flex items-center px-6 border-b border-gray-100 flex-col">
          <h2 className="text-2xl font-extrabold text-[#1f2937] tracking-tight">
            Premium<span className="text-[#ff8c00]">Serve</span>
          </h2>
          <span className="text-sm px-6 w-full text-end md:text-md font-extrabold text-gray-600 tracking-tight">
            PartnerPanel
          </span>
        </div>

        {/* Navigation */}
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
            <UserCircle className="w-5 h-5 mr-3" />
            Profile
          </Link>
          {/* <Link
            to="/profile"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <UserCircle className="w-5 h-5 mr-3" />
            Profile
          </Link> */}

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
            <CalendarDays className="w-5 h-5 mr-3" />
            Bookings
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
            Services
          </Link>

          {/* <Link
            to="/profile"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <UserCircle className="w-5 h-5 mr-3" />
            Profile
          </Link> */}

          {/* <Link
            to="/kyc"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <BadgeCheck className="w-5 h-5 mr-3" />
            KYC
          </Link> */}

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
            <Wallet className="w-5 h-5 mr-3" />
            My Wallet
          </Link>

          <Link
            to="/bank-account"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <Landmark className="w-5 h-5 mr-3" />
            Bank Accounts
          </Link>

          <Link
            to="/time-schedule"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <Clock3 className="w-5 h-5 mr-3" />
            Time Schedule
          </Link>

          <Link
            to="/address"
            className="flex items-center px-4 py-3 rounded-lg transition-colors"
            inactiveProps={{
              className:
                "text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00]",
            }}
            activeProps={{
              className: "bg-orange-50 text-[#ff8c00] font-medium",
            }}
          >
            <Map className="w-5 h-5 mr-3" />
            Address
          </Link>

          {/* <Link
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
            <LifeBuoy className="w-5 h-5 mr-3" />
            Support
          </Link> */}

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
            <Settings className="w-5 h-5 mr-3" />
            Settings
          </Link> */}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-gray-100">
          <button
            onClick={() => {
              void handleSignOut();
            }}
            className="flex items-center w-full px-4 py-3 rounded-lg text-gray-600 hover:bg-orange-50 hover:text-[#ff8c00] transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
