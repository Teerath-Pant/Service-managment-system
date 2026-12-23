import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle, XCircle } from "lucide-react";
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
    className: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    label: "Approved Partner",
  },
  pending: {
    icon: <AlertCircle size={12} />,
    className: "bg-amber-50 text-amber-700 border-amber-200/80",
    label: "Pending Approval",
  },
  rejected: {
    icon: <XCircle size={12} />,
    className: "bg-rose-50 text-rose-700 border-rose-200/80",
    label: "Rejected",
  },
  suspended: {
    icon: <XCircle size={12} />,
    className: "bg-rose-50 text-rose-700 border-rose-200/80",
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
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: myProfileQueryKey });
      },
    }),
  );

  // Going online needs verified KYC; going offline never does.
  const { data: kyc } = useQuery(rpc.partners.profile.getKycStatus.queryOptions());
  const kycVerified = kyc?.status === "verified";

  const badge =
    approvalBadge[myProfile.approvalStatus] ?? approvalBadge.pending;
  const userImage = sessionData?.user?.image;

  return (
    <div className="relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] md:flex-row">
      <div className="pointer-events-none absolute -top-12 -right-12 h-44 w-44 rounded-full bg-orange-100/60 blur-3xl" />

      <div className="relative z-10 flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
        {userImage !== null && userImage !== undefined && userImage !== "" ? (
          <img
            src={userImage}
            alt={myProfile.fullName}
            className="h-20 w-20 rounded-2xl border-2 border-orange-100 object-cover shadow-xs"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-linear-to-br from-[#ff8f00] to-[#ff6d00] text-2xl font-extrabold text-white shadow-sm ring-2 ring-orange-100">
            {myProfile.fullName.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="space-y-1.5">
          <div className="flex flex-col items-center gap-2 sm:flex-row">
            <h2 className="text-2xl font-extrabold text-slate-900">
              {myProfile.fullName}
            </h2>
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold ${badge.className}`}
            >
              {badge.icon} {badge.label}
            </span>
          </div>
          <p className="text-sm font-medium text-slate-500">
            Toggle your live availability to receive incoming booking assignments.
          </p>
        </div>
      </div>

      {/* Online/Offline Switch, and why Online is off when KYC is not verified */}
      <div className="relative z-10 flex flex-col items-center gap-2 md:items-end">
      <div className="relative z-10 flex items-center rounded-xl border border-slate-200/80 bg-slate-100/80 p-1">
        <button
          type="button"
          onClick={() => {
            toggleOnlineMutation.mutate({ online: true });
          }}
          disabled={toggleOnlineMutation.isPending || !kycVerified}
          title={kycVerified ? undefined : "Your KYC must be verified before you can go online"}
          className={`rounded-lg px-5 py-2 text-xs font-bold transition-all disabled:cursor-not-allowed ${
            myProfile.onlineStatus
              ? "bg-white text-emerald-600 shadow-xs"
              : "text-slate-400 hover:text-slate-600"
          } ${kycVerified ? "" : "opacity-50"}`}
        >
          Online
        </button>
        <button
          type="button"
          onClick={() => {
            toggleOnlineMutation.mutate({ online: false });
          }}
          disabled={toggleOnlineMutation.isPending}
          className={`rounded-lg px-5 py-2 text-xs font-bold transition-all ${
            myProfile.onlineStatus
              ? "text-slate-400 hover:text-slate-600"
              : "bg-white text-rose-600 shadow-xs"
          }`}
        >
          Offline
        </button>
      </div>
      {!kycVerified && kyc !== undefined && (
        <p className="relative z-10 max-w-xs text-center text-[11px] font-semibold text-amber-600 md:text-right">
          {kyc.status === "pending"
            ? "Your KYC is under review. You can go online once it is verified."
            : kyc.status === "rejected"
              ? "Your KYC was rejected. Upload your documents again to go online."
              : "Upload your KYC documents. You can go online once they are verified."}
        </p>
      )}
      </div>
    </div>
  );
};

export default ProfileHeader;
