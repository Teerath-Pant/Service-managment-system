import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { ClipboardList, Loader2 } from "lucide-react";
import { BookingAssignmentStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import AssignmentCard from "@/components/partner/booking/assignment-card";
import BookingWorkflowModal from "@/components/partner/booking/booking-workflow-modal";

const PAGE_SIZE = 8;

const STATUS_FILTERS: {
  label: string;
  value: BookingAssignmentStatus | "all";
}[] = [
  { label: "All", value: "all" },
  { label: "New Requests", value: BookingAssignmentStatus.assigned },
  { label: "Accepted", value: BookingAssignmentStatus.accepted },
  { label: "Rejected", value: BookingAssignmentStatus.rejected },
  { label: "Expired", value: BookingAssignmentStatus.expired },
];

const AssignmentsList = () => {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<BookingAssignmentStatus | "all">("all");
  const [manageBookingId, setManageBookingId] = useState<string | null>(null);

  const listQuery = rpc.bookings.getMyAssignments.queryOptions({
    input: {
      page,
      pageSize: PAGE_SIZE,
      ...(status === "all" ? {} : { status }),
    },
    // New jobs show up without a manual refresh.
    refetchInterval: 10_000,
  });
  const { data, isLoading } = useQuery(listQuery);

  return (
    <div className="w-full overflow-hidden md:p-2 space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
          My Jobs
        </h2>
        <p className="text-sm font-medium text-slate-400 mt-0.5">
          Respond to requests and manage active jobs
        </p>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {STATUS_FILTERS.map((filter) => (
          <button
            key={filter.value}
            onClick={() => {
              setStatus(filter.value);
              setPage(1);
            }}
            className={`whitespace-nowrap text-[11px] font-bold px-3 py-1.5 rounded-lg border transition-all ${
              status === filter.value
                ? "bg-[#ff8f00] text-white border-[#e68000] shadow-sm"
                : "bg-white text-slate-500 border-slate-200 hover:border-[#ff8f00]/40 hover:text-[#e68000]"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400">
          <Loader2 size={22} className="animate-spin stroke-2" />
          <span className="text-xs font-medium">Loading your jobs...</span>
        </div>
      )}

      {!isLoading && (!data || data.items.length === 0) && (
        <div className="flex flex-col items-center justify-center gap-2 py-16 text-slate-400">
          <ClipboardList size={26} className="stroke-[1.5]" />
          <span className="text-xs font-bold tracking-wide">
            No assignments found for this filter.
          </span>
        </div>
      )}

      {!isLoading && data && data.items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
