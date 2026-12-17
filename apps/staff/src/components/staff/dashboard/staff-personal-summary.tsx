import { StaffPermission } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarClock,
  CheckCheck,
  Clock,
  FileCheck2,
  LifeBuoy,
  Sparkles,
} from "lucide-react";
import { useStaffContext } from "@/hooks/use-staff-context";

export function StaffPersonalSummary() {
  const { staff, hasPermission } = useStaffContext();

  const canBookings = hasPermission(StaffPermission.manage_bookings);
  const canSupport = hasPermission(StaffPermission.manage_support);
  const canVerifyPartners = hasPermission(
    StaffPermission.verify_partners,
    StaffPermission.manage_partners,
  );

  const { data } = useQuery(
    rpc.dashboard.getStaffOverview.queryOptions({
      refetchInterval: pollEvery(20_000),
    }),
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="rounded-2xl border border-orange-200/70 bg-linear-to-br from-orange-50/70 via-white to-white p-5 shadow-sm lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#e67300]">
              Today&apos;s Priority Queue
            </p>
            <h2 className="mt-0.5 text-base font-extrabold text-slate-900">
              {staff ? `Hi ${staff.fullName.split(" ")[0]}, here is today’s work` : "Today’s Action Queue"}
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-orange-100/80 px-2.5 py-1 text-[11px] font-bold text-[#e67300]">
            <Sparkles size={12} /> Live Queue
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {canBookings && (
            <Link
              to="/bookings"
              search={{ status: "pending" }}
              className="group rounded-xl border border-slate-200/80 bg-white p-3.5 transition hover:border-orange-300 hover:shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-[#ff8c00]">
                  <Clock size={16} />
                </span>
                <ArrowRight
                  size={14}
                  className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#ff8c00]"
                />
              </div>
              <p className="mt-3 text-2xl font-black text-slate-900 tabular-nums">
                {data?.todayUnassignedBookings ?? "—"}
              </p>
              <p className="text-xs font-bold text-slate-700">
                Today&apos;s Unassigned
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {data ? `${data.totalPendingBookings} total pending` : "Pending bookings"}
              </p>
            </Link>
          )}

          {canSupport && (
            <Link
              to="/support"
              className="group rounded-xl border border-slate-200/80 bg-white p-3.5 transition hover:border-orange-300 hover:shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                  <LifeBuoy size={16} />
                </span>
                <ArrowRight
                  size={14}
                  className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#ff8c00]"
                />
              </div>
              <p className="mt-3 text-2xl font-black text-slate-900 tabular-nums">
                {data?.openTickets ?? "—"}
              </p>
              <p className="text-xs font-bold text-slate-700">Open Tickets</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Awaiting team resolution
              </p>
            </Link>
          )}

          {canVerifyPartners && (
            <Link
              to="/partners"
              className="group rounded-xl border border-slate-200/80 bg-white p-3.5 transition hover:border-orange-300 hover:shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                  <FileCheck2 size={16} />
                </span>
                <ArrowRight
                  size={14}
                  className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#ff8c00]"
                />
              </div>
              <p className="mt-3 text-2xl font-black text-slate-900 tabular-nums">
                {data?.pendingPartnerVerifications ?? "—"}
              </p>
              <p className="text-xs font-bold text-slate-700">
                Pending KYC Review
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Partners waiting approval
              </p>
            </Link>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          My Numbers Today
        </p>
        <h2 className="mt-0.5 text-base font-extrabold text-slate-900">
          Personal Output
        </h2>

        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-orange-100/80 text-[#e67300]">
                <CalendarClock size={17} />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Bookings Assigned
                </p>
                <p className="text-[11px] text-slate-400">By you today</p>
              </div>
            </div>
            <span className="text-xl font-black text-slate-900 tabular-nums">
              {data?.myAssignedToday ?? "—"}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/80 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-100/80 text-emerald-700">
                <CheckCheck size={17} />
              </span>
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Tickets Closed
                </p>
                <p className="text-[11px] text-slate-400">
                  Resolved/closed today
                </p>
              </div>
            </div>
            <span className="text-xl font-black text-slate-900 tabular-nums">
              {data?.myTicketsClosedToday ?? "—"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
