import { authClient } from "@shared/lib/auth-client";
import type { Session } from "@repo/auth";
import { useNavigate } from "@tanstack/react-router";
import { SquareArrowOutUpRight } from "lucide-react";

interface props {
  setProfileMenuOpen: () => void;
  data: Session;
}

const ProfileMenu = ({ setProfileMenuOpen, data }: props) => {
  const navigate = useNavigate();
  const handleSignOut = async () => {
    await authClient.signOut();
    void navigate({ to: "/" });
  };
  // const isDashboardVisible =
  //   data.user.role && ["admin", "partner"].includes(data.user.role);

  // const handleDashboard = () => {
  //   setProfileMenuOpen();
  //   if (data.user.role === "admin") {
  //     void navigate({ to: "/admin" });
  //   } else {
  //     void navigate({ to: "/partner" });
  //   }
  // };
  return (
    <>
      {/* Invisible overlay to detect outside click */}
      <div
        role="presentation"
        className="fixed inset-0 z-40"
        onClick={() => {setProfileMenuOpen()}}
      />
      <div className="absolute -right-8 top-full mt-3 w-56 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
        <div className="px-4 py-2 border-b border-gray-100 relative">
          <p className="text-sm font-semibold text-[#1f2937] truncate">
            {data.user.name}
          </p>
          <p className="text-xs text-gray-500 truncate">{data.user.email}</p>
          {data.user.role !== "admin" && (
            <SquareArrowOutUpRight
              onClick={() => {
                void navigate({ to: "/profile" });
                setProfileMenuOpen();
              }}
              className="absolute top-3 right-3 w-4 h-4 text-gray-400"
            />
          )}
        </div>
        <ul className="py-1">
          <li>
            <button
              onClick={() => {
                void navigate({ to: "/wallet" });
                setProfileMenuOpen();
              }}
              className="w-full text-left px-4 py-2 text-sm text-[#1f2937] hover:bg-gray-50 hover:text-[#ff8c00] transition-colors cursor-pointer"
            >
              My Wallet
            </button>
          </li>
          {/* {isDashboardVisible!=="" && (
            <li>
              <button
                onClick={handleDashboard}
                className="block px-4 py-2 text-sm text-[#1f2937] hover:bg-gray-50 hover:text-[#ff8c00] transition-colors"
              >
                Dashboard
              </button>
            </li>
          )} */}
          <li>
            <button
              onClick={() => {
                setProfileMenuOpen();
                void handleSignOut();
              }}
              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              Logout
            </button>
          </li>
        </ul>
      </div>
    </>
  );
};

export default ProfileMenu;
