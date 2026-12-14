import { pollEvery } from "@shared/lib/smart-polling";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { CalendarDays, ChevronDown, Loader2, SlidersHorizontal } from "lucide-react";
import { BookingAssignmentStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import waitingPartnerAnim from "@/assets/lottie/waiting-partner.lottie";
import AssignmentCard from "@/components/partner/booking/assignment-card";
import BookingWorkflowModal from "@/components/partner/booking/booking-workflow-modal";
import { LottieEmptyState } from "@/components/partner/shared/lottie-state";
import { PartnerPageHeader } from "@/components/partner/shared/page-header";

const PAGE_SIZE = 8;

const STATUS_FILTERS: {
  label: string;
  value: BookingAssignmentStatus | "all";
}[] = [
  { label: "Accepted", value: BookingAssignmentStatus.accepted },
  { label: "Rejected", value: BookingAssignmentStatus.rejected },
  { label: "Expired", value: BookingAssignmentStatus.expired },
  { label: "All", value: "all" },
];

const AssignmentsList = () => {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<BookingAssignmentStatus | "all">(
    BookingAssignmentStatus.accepted,
  );
  const [manageBookingId, setManageBookingId] = useState<string | null>(null);

  const listQuery = rpc.bookings.getMyAssignments.queryOptions({
    input: {
      page,
      pageSize: PAGE_SIZE,
      ...(status === "all" ? {} : { status }),
    },
    refetchInterval: pollEvery(30_000),
  });
  const { data, isLoading } = useQuery(listQuery);

  return (
    <div className="space-y-6">
      <PartnerPageHeader
        icon={CalendarDays}
        title="My Jobs"
        description="Respond to incoming service requests and track active job progress."
        badge={
          data !== undefined && (
            <span className="rounded-full border border-orange-200/80 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#e67300]">
              {data.total} {status === "all" ? "total" : status}
            </span>
          )
        }
      />

      {/* Mobile Dropdown Filter */}
      <div className="sm:hidden">
        <label htmlFor="jobs-status-filter" className="sr-only">
          Filter jobs by status
        </label>
        <div className="relative flex items-center rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <SlidersHorizontal
            size={15}
            className="pointer-events-none absolute left-3.5 text-[#ff8c00]"
          />
          <select
            id="jobs-status-filter"
            value={status}
            onChange={(e) => {
              const selected = STATUS_FILTERS.find(
                (f) => f.value === e.target.value,
              );
              if (selected !== undefined) {
                setStatus(selected.value);
                setPage(1);
              }
            }}
            className="w-full appearance-none rounded-2xl bg-transparent py-2.5 pr-9 pl-10 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500/30"
          >
            {STATUS_FILTERS.map((filter) => (
              <option key={filter.value} value={filter.value}>
                Status: {filter.label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={15}
            className="pointer-events-none absolute right-3.5 text-slate-400"
          />
        </div>
      </div>

      {/* Desktop / Tablet Single-Row Filter Pills */}
      <div className="hidden w-fit flex-nowrap gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_1px_3px_rgba(15,23,42,0.03)] sm:inline-flex">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => {
              setStatus(filter.value);
              setPage(1);
            }}
            className={`whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all ${
              status === filter.value
                ? "bg-[#ff8c00] text-white shadow-xs"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white py-16 text-slate-400">
          <Loader2 size={22} className="animate-spin stroke-2" />
          <span className="text-xs font-medium">Loading your jobs…</span>
        </div>
      )}

      {!isLoading && (!data || data.items.length === 0) && (
        <LottieEmptyState
          animationData={waitingPartnerAnim}
          title="No job assignments found"
          description={
            status === "all"
              ? "Stay online to start receiving customer service assignments."
              : `You don't have any ${status} assignments right now.`
          }
          action={
            status === "all" ? undefined : (
              <button
                type="button"
                onClick={() => {
                  setStatus("all");
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                View All Jobs
              </button>
            )
          }
        />
      )}

      {!isLoading && data && data.items.length > 0 && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {data.items.map((assignment) => (
            <AssignmentCard
              key={assignment.id}
              assignment={assignment}
              onManage={() => {
                setManageBookingId(assignment.bookingId);
              }}
            />
          ))}
        </div>
      )}

      {data && data.items.length > 0 && (
        <Pagination
          page={data.page}
          totalPages={data.totalPages}
          pageSize={PAGE_SIZE}
          totalItems={data.total}
          itemsCount={data.items.length}
          onPageChange={setPage}
        />
      )}

      {manageBookingId !== null && (
        <BookingWorkflowModal
          bookingId={manageBookingId}
          onClose={() => {
            setManageBookingId(null);
          }}
        />
      )}
    </div>
  );
};

export default AssignmentsList;
