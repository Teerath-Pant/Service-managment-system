import { BookingStatus, StaffPermission } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  ChevronDown,
  ClipboardList,
  Clock,
  Eye,
  Loader2,
  Search,
  UserCheck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import BookingDetailsModal from "@/components/staff/booking/booking-details-modal";
import {
  formatCurrency,
  formatDateTime,
} from "@/components/staff/booking/booking-format";
import BookingStatusBadge from "@/components/staff/booking/booking-status-badge";
import { PageHeader } from "@/components/staff/shared/page-header";
import { useStaffContext } from "@/hooks/use-staff-context";

const PAGE_SIZE = 10;

const STATUS_FILTERS: { label: string; value: BookingStatus | "all" }[] = [
  { label: "All Statuses", value: "all" },
  { label: "Pending", value: BookingStatus.pending },
  { label: "Assigned", value: BookingStatus.assigned },
  { label: "Accepted", value: BookingStatus.accepted },
  { label: "Partner Arrived", value: BookingStatus.partner_arrived },
  { label: "In Progress", value: BookingStatus.in_progress },
  { label: "Completed", value: BookingStatus.completed },
  { label: "Cancelled", value: BookingStatus.cancelled },
  { label: "Refunded", value: BookingStatus.refunded },
];

const isStatusFilter = (value: string): value is BookingStatus | "all" =>
  value === "all" ||
  (BookingStatus.values as readonly string[]).includes(value);

type BookingsTableProps = {
  customerId?: string;
  customerName?: string;
  initialStatus?: BookingStatus | "all";
};

const BookingsTable = ({
  customerId,
  customerName,
  initialStatus,
}: BookingsTableProps) => {
  const navigate = useNavigate();
  const { hasPermission } = useStaffContext();
  const canListPartners = hasPermission(
    StaffPermission.manage_partners,
    StaffPermission.verify_partners,
  );

  const hasCustomerFilter = customerId !== undefined && customerId !== "";
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<BookingStatus | "all">(
    // Everything by default: starting on "Pending" hid the bookings already assigned.
    initialStatus ?? "all",
  );
  const [todayUnassigned, setTodayUnassigned] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [partnerFilter, setPartnerFilter] = useState("");
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = searchInput.trim();
      setDebouncedSearch((prev) => {
        if (prev !== next) {
          setPage(1);
        }
        return next;
      });
    }, 300);
    return () => {
      clearTimeout(timer);
    };
  }, [searchInput]);

  const partnersQuery = useQuery(
    rpc.partners.profile.listAll.queryOptions({
      input: { page: 1, pageSize: 100 },
      enabled: canListPartners,
    }),
  );

  const listQuery = rpc.bookings.listAll.queryOptions({
    input: {
      page,
      pageSize: PAGE_SIZE,
      ...(!todayUnassigned && status !== "all" ? { status } : {}),
      ...(todayUnassigned ? { todayUnassigned: true } : {}),
      ...(hasCustomerFilter ? { customerId } : {}),
      ...(debouncedSearch === "" ? {} : { search: debouncedSearch }),
      ...(dateFilter === "" ? {} : { date: dateFilter }),
      ...(partnerFilter === "" ? {} : { partnerId: partnerFilter }),
    },
    refetchInterval: pollEvery(30_000),
  });
  const { data, isLoading } = useQuery(listQuery);

  const hasExtraFilters =
    todayUnassigned ||
    debouncedSearch !== "" ||
    dateFilter !== "" ||
    partnerFilter !== "";

  const resetExtraFilters = () => {
    setTodayUnassigned(false);
    setSearchInput("");
    setDebouncedSearch("");
    setDateFilter("");
    setPartnerFilter("");
    setPage(1);
  };

  let badgeLabel = status.replaceAll("_", " ");
  if (todayUnassigned) {
    badgeLabel = "today unassigned";
  } else if (status === "all") {
    badgeLabel = "total";
  }

  return (
    <div className="space-y-6">
      <PageHeader
        icon={CalendarDays}
        title="Bookings"
        description="Track live service requests, assign partners, and manage order lifecycle."
        badge={
          data !== undefined && (
            <span className="rounded-full border border-orange-200/80 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#e67300]">
              {data.total} {badgeLabel}
            </span>
          )
        }
        actions={
          <>
            {hasCustomerFilter && (
              <button
                type="button"
                onClick={() => {
                  void navigate({ to: "/bookings", search: {} });
                }}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-bold text-[#e67300] transition hover:bg-orange-100"
              >
                <span>
                  Customer:{" "}
                  {customerName !== undefined && customerName !== ""
                    ? customerName
                    : `${customerId.slice(0, 8)}…`}
                </span>
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setTodayUnassigned((prev) => !prev);
                setPage(1);
              }}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                todayUnassigned
                  ? "border-[#ff8c00] bg-[#ff8c00] text-white shadow-xs"
                  : "border-orange-200 bg-orange-50/70 text-[#e67300] hover:bg-orange-100"
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              Today&apos;s Unassigned
            </button>
            <div className="relative w-44">
              <select
                aria-label="Filter bookings by status"
                value={todayUnassigned ? BookingStatus.pending : status}
                onChange={(e) => {
                  const { value } = e.target;
                  if (isStatusFilter(value)) {
                    setTodayUnassigned(false);
                    setStatus(value);
                    setPage(1);
                  }
                }}
                className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pr-9 pl-3.5 text-xs font-bold text-slate-700 shadow-xs transition-colors focus:border-[#ff8c00] focus:outline-none"
              >
                {STATUS_FILTERS.map((filter) => (
                  <option key={filter.value} value={filter.value}>
                    {filter.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-slate-400"
              />
            </div>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="relative min-w-56 flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            aria-label="Search bookings by number, customer name, or phone"
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value);
            }}
            placeholder="Search booking #, customer name, or phone..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-[#ff8c00] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <input
            type="date"
            aria-label="Filter by scheduled date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#ff8c00] focus:bg-white focus:outline-none"
          />
          {dateFilter !== "" && (
            <button
              type="button"
              aria-label="Clear date filter"
              onClick={() => {
                setDateFilter("");
                setPage(1);
              }}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {canListPartners && (
          <div className="relative w-48">
            <select
              aria-label="Filter bookings by partner"
              value={partnerFilter}
              onChange={(e) => {
                setPartnerFilter(e.target.value);
                setPage(1);
              }}
              className="w-full cursor-pointer appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2 pr-8 pl-3 text-xs font-semibold text-slate-700 focus:border-[#ff8c00] focus:bg-white focus:outline-none"
            >
              <option value="">All Partners</option>
              {(partnersQuery.data?.items ?? []).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName}
                </option>
              ))}
            </select>
            <ChevronDown
              size={14}
              className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-slate-400"
            />
          </div>
        )}

        {hasExtraFilters && (
          <button
            type="button"
            onClick={resetExtraFilters}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
          >
            <X size={13} /> Clear
          </button>
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse whitespace-nowrap text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70">
                <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Booking #
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Customer &amp; Service
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Partner
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Scheduled At
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Total
                </th>
                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {isLoading && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-14 text-center text-xs font-medium text-slate-400"
                  >
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2
                        size={20}
                        className="animate-spin stroke-2 text-slate-300"
                      />
                      <span>Fetching bookings…</span>
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading && (!data || data.items.length === 0) && (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                      <ClipboardList size={24} className="stroke-[1.5]" />
                      <span className="text-xs font-bold tracking-wide">
                        No bookings found for this filter.
                      </span>
                      {hasExtraFilters && (
                        <button
                          type="button"
                          onClick={resetExtraFilters}
                          className="mt-1 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-[#e67300] hover:bg-orange-100"
                        >
                          Reset Filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}

              {!isLoading &&
                data?.items.map((booking) => (
                  <tr
                    key={booking.id}
                    className="transition-colors duration-150 hover:bg-slate-50/60"
                  >
                    <td className="px-6 py-3.5">
                      <span className="inline-flex rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
                        {booking.bookingNumber}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-800">
                        {booking.customerName}
                      </p>
                      {booking.serviceName !== null &&
                      booking.serviceName !== "" ? (
                        <span className="mt-0.5 inline-flex rounded-md bg-orange-50 px-1.5 py-0.5 text-[11px] font-semibold text-[#e67300]">
                          Request: {booking.serviceName}
                        </span>
                      ) : (
                        booking.items.length > 0 && (
                          <span className="block max-w-64 truncate text-xs text-slate-400">
                            {booking.items.map((i) => i.packageName).join(", ")}
                          </span>
                        )
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {booking.assignedPartnerName !== null &&
                      booking.assignedPartnerName !== undefined &&
                      booking.assignedPartnerName !== "" ? (
                        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-700">
                          <UserCheck size={12} className="text-emerald-600" />
                          {booking.assignedPartnerName}
                        </span>
                      ) : (
                        <span className="font-medium text-slate-400">
                          Unassigned
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-600">
                      {formatDateTime(booking.scheduledAt)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-extrabold text-slate-800 tabular-nums">
                      {formatCurrency(booking.totalAmount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <BookingStatusBadge status={booking.status} />
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center justify-end">
                        <button
                          type="button"
                          aria-label="View booking"
                          onClick={() => {
                            setSelectedBookingId(booking.id);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                            booking.status === BookingStatus.pending
                              ? "bg-[#ff8c00] text-white hover:bg-[#e67e00]"
                              : "bg-orange-50 text-[#e67300] hover:bg-orange-100"
                          }`}
                        >
                          <Eye size={13} className="stroke-[2.3]" />
                          <span>
                            {booking.status === BookingStatus.pending
                              ? "Assign"
                              : "View"}
                          </span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-6 py-3">
          <Pagination
            page={data?.page ?? page}
            totalPages={data?.totalPages ?? 1}
            pageSize={PAGE_SIZE}
            totalItems={data?.total ?? 0}
            itemsCount={data?.items.length ?? 0}
            onPageChange={setPage}
          />
        </div>
      </div>

      {selectedBookingId !== null && selectedBookingId !== "" && (
        <BookingDetailsModal
          bookingId={selectedBookingId}
          onClose={() => {
            setSelectedBookingId(null);
          }}
        />
      )}
    </div>
  );
};

export default BookingsTable;
