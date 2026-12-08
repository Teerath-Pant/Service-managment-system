import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Check, Loader2, Power, ShieldBan, X } from "lucide-react";
import { PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";

type PartnerActionsProps = {
  partnerId: string;
  approvalStatus: PartnerApprovalStatus;
  status: PartnerStatus;
};

const PartnerActions = ({ partnerId, approvalStatus, status }: PartnerActionsProps) => {
  const queryClient = useQueryClient();

  const invalidateList = async() =>{
    await queryClient.invalidateQueries({
      queryKey: rpc.partners.profile.listAll.key(),
    });}

  const approvalMutation = useMutation(
    rpc.partners.profile.updateApprovalStatus.mutationOptions({
      meta: { successMessage: "Approval status updated" },
      onSuccess: invalidateList,
    }),
  );

  const statusMutation = useMutation(
    rpc.partners.profile.updateStatus.mutationOptions({
      meta: { successMessage: "Partner status updated" },
      onSuccess: invalidateList,
    }),
  );

  const isBusy = approvalMutation.isPending || statusMutation.isPending;

  return (
    <div className="space-y-3 pt-3 border-t border-slate-100">
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
        Actions
      </p>

      {/* Pending approval — the only decision here is approve or reject */}
      {approvalStatus === PartnerApprovalStatus.pending && (
        <div className="flex items-center gap-2">
          <button
            disabled={isBusy}
            onClick={() =>{
              approvalMutation.mutate({
                partnerId,
                approvalStatus: PartnerApprovalStatus.approved,
              })}
            }
            className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-3 py-2 rounded-lg transition-all"
          >
            {approvalMutation.isPending ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Check size={13} />
            )}
            Approve
          </button>
          <button
            disabled={isBusy}
            onClick={() =>{
              approvalMutation.mutate({
                partnerId,
                approvalStatus: PartnerApprovalStatus.rejected,
              })}
            }
            className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 disabled:opacity-50 px-3 py-2 rounded-lg transition-all"
          >
            <X size={13} />
            Reject
          </button>
        </div>
      )}

      {/* Already approved — manage active/inactive/blocked */}
      {approvalStatus === PartnerApprovalStatus.approved && (
        <div className="flex items-center gap-2 flex-wrap">
          {status !== PartnerStatus.active && (
            <button
              disabled={isBusy}
              onClick={() =>{
                statusMutation.mutate({ partnerId, status: PartnerStatus.active })}
              }
              className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 disabled:opacity-50 px-3 py-2 rounded-lg transition-all"
            >
              <Power size={13} />
              Set Active
            </button>
          )}
          {status !== PartnerStatus.inactive && (
            <button
              disabled={isBusy}
              onClick={() =>{
                statusMutation.mutate({ partnerId, status: PartnerStatus.inactive })}
              }
              className="flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 px-3 py-2 rounded-lg transition-all"
            >
              <Power size={13} />
              Set Inactive
            </button>
          )}
          {status !== PartnerStatus.blocked && (
            <button
              disabled={isBusy}
              onClick={() =>{
                statusMutation.mutate({ partnerId, status: PartnerStatus.blocked })}
              }
              className="flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-100 disabled:opacity-50 px-3 py-2 rounded-lg transition-all"
            >
              <ShieldBan size={13} />
              Block
            </button>
          )}
        </div>
      )}

      {/* Rejected or suspended — allow re-approval */}
      {(approvalStatus === PartnerApprovalStatus.rejected ||
        approvalStatus === PartnerApprovalStatus.suspended) && (
        <button
          disabled={isBusy}
          onClick={() =>{
            approvalMutation.mutate({
              partnerId,
              approvalStatus: PartnerApprovalStatus.approved,
            })}
          }
          className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 disabled:opacity-50 px-3 py-2 rounded-lg transition-all"
        >
          {approvalMutation.isPending ? (
            <Loader2 size={13} className="animate-spin" />
          ) : (
            <Check size={13} />
          )}
          Re-approve
        </button>
      )}

      {(approvalMutation.isError || statusMutation.isError) && (
        <p className="text-xs font-semibold text-red-600">
          {approvalMutation.error?.message ?? statusMutation.error?.message}
        </p>
      )}
    </div>
  );
};

export default PartnerActions;
