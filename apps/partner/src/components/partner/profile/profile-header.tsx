import { rpc } from "@shared/lib/rpc";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle, AlertCircle, XCircle } from "lucide-react";
import type { JSX } from "react/jsx-runtime";

type MyProfileQueryKey = ReturnType<typeof rpc.partners.profile.getMy.queryKey>;

interface ProfileHeaderProps {
  myProfile: {
    fullName: string;
    approvalStatus: string;
    onlineStatus: boolean;
  };
  sessionData: { user?: { image?: string | null } } | null | undefined;
  myProfileQueryKey: MyProfileQueryKey;
}

const approvalBadge: Record<
  string,
  { icon: JSX.Element; className: string; label: string }
> = {
  approved: {
    icon: <CheckCircle size={12} />,
    className: "bg-emerald-50 text-emerald-700 border-emerald-100",
    label: "Approved Partner",
  },
  pending: {
    icon: <AlertCircle size={12} />,
    className: "bg-amber-50 text-amber-700 border-amber-100",
    label: "Pending Approval",
  },
  rejected: {
    icon: <XCircle size={12} />,
    className: "bg-rose-50 text-rose-700 border-rose-100",
    label: "Rejected",
  },
  suspended: {
    icon: <XCircle size={12} />,
    className: "bg-rose-50 text-rose-700 border-rose-100",
    label: "Suspended",
  },
};

const ProfileHeader = ({
  myProfile,
  sessionData,
  myProfileQueryKey,
}: ProfileHeaderProps) => {
  const queryClient = useQueryClient();

  const toggleOnlineMutation = useMutation(
    rpc.partners.profile.toggleOnlineStatus.mutationOptions({
      meta: { successMessage: "Status updated!" },
      onSuccess: async() => {
        await queryClient.invalidateQueries({ queryKey: myProfileQueryKey });
      },
    }),
  );

  const badge =
    approvalBadge[myProfile.approvalStatus] ?? approvalBadge.pending;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50/60 rounded-full blur-3xl -z-10" />

      <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
        <div className="relative">
          <img
            src={
              sessionData?.user?.image ?? "/user.jpg"
            }
            alt="Profile"
            className="w-28 h-28 rounded-full object-cover border-4 border-slate-50 shadow-sm"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <h2 className="text-2xl font-bold text-slate-800">
              {myProfile.fullName}
            </h2>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 border ${badge.className}`}
            >
              {badge.icon} {badge.label}
            </span>
          </div>
          <p className="text-sm text-slate-500 font-medium">
            Workspace Status Profile
          </p>
        </div>
      </div>

      {/* Online/Offline Switch */}
      <div className="flex items-center bg-slate-100/80 border border-slate-200/60 rounded-xl p-1">
        <button
          onClick={() => {toggleOnlineMutation.mutate({ online: true })}}
          disabled={toggleOnlineMutation.isPending}
          className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
            myProfile.onlineStatus
              ? "bg-white text-emerald-600 shadow-sm"
              : "text-slate-400 opacity-60"
          }`}
        >
          Online
        </button>
        <button
          onClick={() => {toggleOnlineMutation.mutate({ online: false })}}
          disabled={toggleOnlineMutation.isPending}
          className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
            myProfile.onlineStatus
              ? "text-slate-400 opacity-60"
              : "bg-white text-rose-600 shadow-sm"
          }`}
        >
          Offline
        </button>
      </div>
    </div>
  );
};

export default ProfileHeader;
