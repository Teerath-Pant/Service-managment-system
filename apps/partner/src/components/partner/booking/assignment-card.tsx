import { useMutation, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import {
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  MessageSquareWarning,
  Navigation,
  Sparkles,
  TriangleAlert,
  Wrench,
  X,
} from "lucide-react";
import type { PartnerAssignmentItemOutput } from "@repo/schemas/booking-assignment";
import AssignmentStatusBadge from "@/components/partner/booking/assignment-status-badge";
import { ARRIVAL_LEAD_HOURS } from "@repo/shared/service-area";
import LiveLocationSharer from "@/components/partner/booking/live-location-sharer";
import { formatDateTime } from "@/components/partner/booking/booking-format";

type AssignmentCardProps = {
  assignment: PartnerAssignmentItemOutput;
  onManage: () => void;
};

function getManageLabel(isCompleted: boolean, bookingStatus: string): string {
  if (isCompleted) {
    return "Completed Job";
  }
  if (bookingStatus === "cancelled") {
    return "View Details";
  }
  return "Manage Job";
}

function getHeroBackdrop(
  isCompleted: boolean,
  isCancelled: boolean,
  isRejectedOrExpired: boolean,
): string {
  if (isCompleted) {
    return "from-emerald-950 via-slate-900 to-slate-900";
  }
  if (isCancelled || isRejectedOrExpired) {
    return "from-slate-800 via-slate-800 to-slate-900";
  }
  return "from-slate-900 via-[#171c2b] to-[#1e1b26]";
}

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
  const isCancelled = assignment.booking.status === "cancelled";
  // On the way or on the job: the customer can follow the partner on a map.
  // An accepted job counts only when the visit is near: a job taken a day ahead
  // must not start sharing the partner's position yet.
  const visitIsNear =
    new Date(assignment.booking.scheduledAt).getTime() - Date.now() <=
    ARRIVAL_LEAD_HOURS * 60 * 60 * 1000;
  const isOnTheJob =
    isAccepted &&
    (["partner_arrived", "in_progress"].includes(assignment.booking.status) ||
      (assignment.booking.status === "accepted" && visitIsNear));
  const isRejectedOrExpired =
    assignment.status === "rejected" || assignment.status === "expired";

  const hasAmount = Number(assignment.booking.totalAmount) > 0;
  const serviceTitle =
    assignment.booking.serviceName ?? "Service Assignment";
  const problemText = assignment.booking.problem?.trim() ?? "";
  const customerInitial = assignment.booking.customerName
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-[0_8px_30px_-12px_rgba(15,23,42,0.12)] transition-all duration-300 hover:-translate-y-1 hover:border-orange-300/80 hover:shadow-[0_22px_45px_-15px_rgba(249,115,22,0.18)]">
      {/* Dark Premium Hero Band */}
      <div
        className={`relative overflow-hidden bg-linear-to-br px-5 pt-5 pb-5 text-white ${getHeroBackdrop(isCompleted, isCancelled, isRejectedOrExpired)}`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-10 -right-10 h-36 w-36 rounded-full blur-2xl ${
            isCompleted ? "bg-emerald-500/25" : "bg-[#ff8c00]/25"
          }`}
        />
        <Sparkles
          size={92}
          strokeWidth={1.1}
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-4 text-white opacity-[0.04]"
        />

        <div className="relative z-10 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-[11px] font-bold tracking-wide text-slate-200 backdrop-blur-xs">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isCompleted ? "bg-emerald-400" : "bg-[#ff8c00]"
              }`}
            />
            #{assignment.booking.bookingNumber}
          </span>
          <AssignmentStatusBadge
            status={assignment.status}
            bookingStatus={assignment.booking.status}
          />
        </div>

        {isOnTheJob && (
          <div className="relative z-10 mt-3 rounded-lg bg-white/10 px-3 py-2">
            <LiveLocationSharer bookingId={assignment.bookingId} />
          </div>
        )}

        <div className="relative z-10 mt-4 flex items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-orange-300/90">
              Service Package
            </p>
            <h3 className="mt-1 truncate text-xl font-extrabold capitalize tracking-tight text-white">
              {serviceTitle}
            </h3>
          </div>

          {hasAmount && (
            <div className="shrink-0 text-right">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                Amount
              </p>
              <p className="mt-0.5 text-2xl font-black leading-none tracking-tight text-white tabular-nums">
                ₹{assignment.booking.totalAmount}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Crisp White Body */}
      <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
        <div className="space-y-4">
          {/* Visit Time & Assigned Timeline */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-orange-100/90 bg-linear-to-r from-orange-50/80 to-amber-50/40 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#ff8c00] shadow-xs ring-1 ring-orange-200/70">
                <CalendarClock size={17} strokeWidth={2.2} />
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#e67300]">
                  Scheduled Visit
                </p>
                <p className="text-xs font-extrabold text-slate-900">
                  {formatDateTime(assignment.booking.scheduledAt)}
                </p>
              </div>
            </div>
            <div className="hidden text-right sm:block">
              <p className="flex items-center justify-end gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <Clock size={10} /> Assigned
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-slate-500">
                {formatDateTime(assignment.assignedAt)}
              </p>
            </div>
          </div>

          {/* Customer & Location */}
          <div className="flex items-start justify-between gap-3 px-1">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-orange-500 to-amber-500 text-xs font-extrabold text-white shadow-xs">
                {customerInitial === "" ? "C" : customerInitial}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-slate-900">
                  {assignment.booking.customerName}
                </p>
                <p className="mt-0.5 flex items-start gap-1 text-xs font-medium text-slate-500 wrap-break-word">
                  <MapPin
                    size={13}
                    className="mt-0.5 shrink-0 text-slate-400"
                  />
                  <span>{assignment.booking.addressLine}</span>
                </p>
              </div>
            </div>

            {assignment.booking.distanceKm !== null && (
              <span
                className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                  assignment.booking.withinServiceRadius === false
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-emerald-200/80 bg-emerald-50 text-emerald-700"
                }`}
              >
                {assignment.booking.withinServiceRadius === false ? (
                  <TriangleAlert size={11} />
                ) : (
                  <Navigation size={11} />
                )}
                {assignment.booking.distanceKm.toFixed(1)} km
              </span>
            )}
          </div>

          {/* Problem Note */}
          {problemText !== "" && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-slate-100 bg-slate-50/80 px-3.5 py-3">
              <MessageSquareWarning
                size={15}
                className="mt-0.5 shrink-0 text-[#ff8c00]"
              />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Customer Issue Note
                </p>
                <p className="mt-0.5 text-xs font-medium leading-relaxed text-slate-700 wrap-break-word">
                  {problemText}
                </p>
              </div>
            </div>
          )}

          {respondMutation.isError && (
            <p className="text-xs font-semibold text-red-600">
              {respondMutation.error.message}
            </p>
          )}
        </div>

        {/* Footer CTA */}
        {(isPending || isAccepted) && (
          <div className="pt-1">
            {isPending && (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={respondMutation.isPending}
                  onClick={() => {
                    respondMutation.mutate({
                      assignmentId: assignment.id,
                      accept: true,
                    });
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-sm shadow-emerald-600/20 transition-all hover:bg-emerald-700 disabled:opacity-50"
                >
                  {respondMutation.isPending ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Check size={14} />
                  )}
                  <span>Accept Job</span>
                </button>
                <button
                  type="button"
                  disabled={respondMutation.isPending}
                  onClick={() => {
                    respondMutation.mutate({
                      assignmentId: assignment.id,
                      accept: false,
                    });
                  }}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50/60 px-4 py-3 text-xs font-bold text-rose-600 transition-all hover:bg-rose-100 disabled:opacity-50"
                >
                  <X size={14} />
                  <span>Decline</span>
                </button>
              </div>
            )}

            {isAccepted && (
              <button
                type="button"
                onClick={onManage}
                className={`flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-xs font-bold text-white shadow-md transition-all active:scale-[0.99] ${
                  isCompleted
                    ? "bg-linear-to-r from-emerald-600 to-teal-600 shadow-emerald-600/20 hover:from-emerald-700 hover:to-teal-700"
                    : "bg-linear-to-r from-[#ff8f00] to-[#ff6d00] shadow-orange-500/25 hover:from-[#e68000] hover:to-[#e65c00]"
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <Wrench size={15} />
                )}
                <span>
                  {getManageLabel(isCompleted, assignment.booking.status)}
                </span>
                <ArrowRight
                  size={14}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentCard;
