import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Loader2 } from "lucide-react";
import { PartnerApprovalStatus } from "@repo/shared/enums";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog";

type AssignPartnerDialogProps = {
  bookingId: string;
  onClose: () => void;
};

// Admin picks who takes a package booking. Same card list as RequestAssignDialog.
const AssignPartnerDialog = ({
  bookingId,
  onClose,
}: AssignPartnerDialogProps) => {
  const queryClient = useQueryClient();
  const [partnerId, setPartnerId] = useState<string | null>(null);

  // Only approved, active partners can be assigned — matches the backend's rules.
  const partnersQuery = useQuery(
    rpc.partners.profile.listAll.queryOptions({
      input: {
        page: 1,
        pageSize: 100,
        approvalStatus: PartnerApprovalStatus.approved,
        status: "active",
      },
    }),
  );
  const partners = partnersQuery.data?.items;

  const assignMutation = useMutation(
    rpc.bookings.assign.mutationOptions({
      meta: { successMessage: "Partner assigned successfully" },
      onSuccess: async () => {
        await Promise.all([
          // No `input` on purpose: refreshes every cached listAll query
          // whatever its status or page.
          queryClient.invalidateQueries({ queryKey: rpc.bookings.listAll.key() }),
          queryClient.invalidateQueries({
            queryKey: rpc.bookings.getById.queryKey({ input: { id: bookingId } }),
          }),
          queryClient.invalidateQueries({
            queryKey: rpc.bookings.getStatusHistory.queryKey({
              input: { id: bookingId },
            }),
          }),
        ]);
        onClose();
      },
    }),
  );

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            Choose a service partner
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            Partner must already offer every package in this booking.
          </DialogDescription>
        </DialogHeader>

        {partnersQuery.isLoading && (
          <Loader2 size={20} className="mx-auto animate-spin text-slate-400" />
        )}
        {partners?.length === 0 && (
          <p className="text-sm text-slate-500">
            No approved partners available to assign.
          </p>
        )}

        <ul className="space-y-2">
          {partners?.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => {
                  setPartnerId(p.id);
                }}
                className={`w-full text-left border rounded-xl p-3 ${
                  partnerId === p.id
                    ? "border-[#ff8f00] bg-orange-50/50"
                    : "border-slate-200"
                }`}
              >
                <span className="block text-sm font-bold text-slate-900">
                  {p.fullName || p.name}
                  {p.onlineStatus && (
                    <span className="ml-2 text-[10px] text-emerald-600">
                      ● Online
                    </span>
                  )}
                </span>
                <span className="block text-xs text-slate-500">
                  {p.phone} · ★ {Number(p.averageRating).toFixed(1)} ·{" "}
                  {p.completedJobs} jobs
                </span>
              </button>
            </li>
          ))}
        </ul>

        <p className="text-[11px] text-slate-400">
          Only approved partners are shown. The server still checks that the
          partner offers every package in this booking.
        </p>

        {assignMutation.isError && (
          <p className="text-xs font-semibold text-red-600">
            {assignMutation.error.message}
          </p>
        )}

        <button
          type="button"
          disabled={partnerId === null || assignMutation.isPending}
          onClick={() => {
            if (partnerId !== null) {
              assignMutation.mutate({ bookingId, partnerId });
            }
          }}
          className="w-full text-sm font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] disabled:opacity-50 py-2.5 rounded-xl"
        >
          {assignMutation.isPending ? "Assigning..." : "Assign Partner"}
        </button>
      </DialogContent>
    </Dialog>
  );
};

export default AssignPartnerDialog;
