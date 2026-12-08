import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { AlertTriangle } from "lucide-react";

const ApprovalNotice = () => {
  const { data: myProfile } = useQuery(
    rpc.partners.profile.getMy.queryOptions(),
  );

  if (!myProfile || myProfile.approvalStatus === "approved") {return null;}

  return (
    <div className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-2xl p-4">
      <AlertTriangle size={20} className="text-amber-600 shrink-0" />
      <p className="text-sm font-medium text-amber-800">
        Your profile is currently{" "}
        <span className="font-bold">{myProfile.approvalStatus}</span>{" "}approval.
          You can add services once your profile has been approved by the admin.
      </p>
    </div>
  );
};

export default ApprovalNotice;
