import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Check, CheckCircle2, Loader2, MapPin, TriangleAlert, Wrench, X } from "lucide-react";
import type { PartnerAssignmentItemOutput } from "@repo/schemas/booking-assignment";
import AssignmentStatusBadge from "@/components/partner/booking/assignment-status-badge";
import { formatDateTime, truncateId } from "@/components/partner/booking/booking-format";

type AssignmentCardProps = {
  assignment: PartnerAssignmentItemOutput;
  onManage: () => void;
};

const AssignmentCard = ({ assignment, onManage }: AssignmentCardProps) => {
  const queryClient = useQueryClient();

  const respondMutation = useMutation(
    rpc.bookings.respondToAssignment.mutationOptions({
      meta: { successMessage: "Response submitted" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getMyAssignments.key(),
        });
      },
    }),
  );

  const isPending = assignment.status === "assigned";
  const isAccepted = assignment.status === "accepted";
  const isCompleted = assignment.booking.status === "completed";

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl shadow-[0_2px_12px_rgba(0,0,0,0.01)] p-4 sm:p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Booking
          </p>
          <p className="text-sm font-mono font-bold text-slate-800">
            {truncateId(assignment.bookingId)}
          </p>
        </div>
        <AssignmentStatusBadge
          status={assignment.status}
          bookingStatus={assignment.booking.status}
        />
      </div>

      <p className="text-xs font-semibold text-slate-500">
        Assigned: {formatDateTime(assignment.assignedAt)}
      </p>

      <div className="text-xs space-y-1">
        <p className="font-bold text-[#e68000]">
          Visit: {formatDateTime(assignment.booking.scheduledAt)}
        </p>
        {assignment.booking.serviceName !== null && (
          <>
            <p className="font-bold text-slate-800">
              {assignment.booking.serviceName}
              {Number(assignment.booking.totalAmount) > 0 &&
                ` · ₹${assignment.booking.totalAmount}`}
            </p>
            <p className="text-slate-600 wrap-break-word">
              Problem: {assignment.booking.problem}
            </p>
          </>
        )}
        <p className="font-semibold text-slate-600">
          {assignment.booking.customerName} · {assignment.booking.addressLine}
        </p>
      </div>

      {assignment.booking.distanceKm !== null && (
        <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <MapPin size={13} className="text-[#ff8f00]" />
          {assignment.booking.distanceKm.toFixed(1)} km from your base
          {assignment.booking.withinServiceRadius === false && (
            <span className="flex items-center gap-1 text-amber-700">
              <TriangleAlert size={12} /> outside your radius
            </span>
          )}
        </p>
      )}

      {isPending && (
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
          <button
            disabled={respondMutation.isPending}
            onClick={() =>{
              respondMutation.mutate({ assignmentId: assignment.id, accept: true })}
            }
            className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 px-3 py-2 rounded-lg transition-all"
          >
            {respondMutation.isPending ? (
              <Loader2 size={13} className="animate-spin" />
            ) : (
              <Check size={13} />
            )}
            Accept
          </button>
          <button
            disabled={respondMutation.isPending}
            onClick={() =>{
              respondMutation.mutate({ assignmentId: assignment.id, accept: false })}
            }
            className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-100 disabled:opacity-50 px-3 py-2 rounded-lg transition-all"
          >
            <X size={13} />
            Reject
          </button>
        </div>
      )}

      {isAccepted && (
        <div className="pt-2 border-t border-slate-100">
          <button
            onClick={onManage}
            className={`w-full flex items-center justify-center gap-1.5 text-xs font-bold text-white px-3 py-2 rounded-lg transition-all ${
              isCompleted
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-[#ff8f00] hover:bg-[#e68000]"
            }`}
          >
            {isCompleted ? <CheckCircle2 size={13} /> : <Wrench size={13} />}
            {isCompleted
              ? "Completed"
              : assignment.booking.status === "cancelled"
                ? "View Job"
                : "Manage Job"}
          </button>
        </div>
      )}

      {respondMutation.isError && (
        <p className="text-xs font-semibold text-red-600">
          {respondMutation.error.message}
        </p>
      )}
    </div>
  );
};

export default AssignmentCard;
