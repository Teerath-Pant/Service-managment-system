import { authClient } from "@shared/lib/auth-client";
import type { Session } from "@repo/auth";
import { useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, LogOut } from "lucide-react";
import { motion } from "motion/react-sync";

interface ProfileMenuProps {
  setProfileMenuOpen: () => void;
  data: Session;
}

const ProfileMenu = ({ setProfileMenuOpen, data }: ProfileMenuProps) => {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await authClient.signOut();
    void navigate({ to: "/" });
  };

  return (
    <>
      {/* Invisible overlay to detect outside click */}
      <button
        type="button"
        aria-label="Close profile menu"
        className="fixed inset-0 z-40 cursor-default"
        onClick={() => {
          setProfileMenuOpen();
        }}
      />
      <motion.div
        initial={{ opacity: 0, y: -8, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.96 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="absolute right-0 top-full mt-3 w-56 rounded-2xl border border-slate-100 bg-white py-1.5 shadow-xl z-50"
      >
        <div className="border-b border-slate-100 px-4 py-2.5">
          <p className="truncate text-sm font-bold text-slate-900">
            {data.user.name}
          </p>
          <p className="truncate text-xs text-slate-400">{data.user.email}</p>
        </div>

        <ul className="py-1">
          <li>
            <button
              type="button"
              onClick={() => {
                void navigate({ to: "/booking" });
                setProfileMenuOpen();
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-semibold text-slate-700 transition-colors hover:bg-blue-50/70 hover:text-[#2B49F8]"
            >
              <LayoutDashboard size={15} />
              <span>Dashboard</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen();
                void handleSignOut();
              }}
              className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </li>
        </ul>
      </motion.div>
    </>
  );
};

export default ProfileMenu;
