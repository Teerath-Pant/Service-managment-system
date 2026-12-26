import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarCheck,
  LifeBuoy,
  UserCheck,
  UserRound,
} from "lucide-react";
import { TicketPriority, TicketStatus } from "@repo/shared/enums";
import Pagination from "@shared/components/pagination";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
  formatWhen,
} from "@shared/components/support/ticket-badges";
import TicketThread from "@shared/components/support/ticket-thread";
import { rpc } from "@shared/lib/rpc";
import { franchiseStaffQueries } from "@/apis/staff.api";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

const PAGE_SIZE = 15;
const selectClass =
  "text-xs font-bold text-slate-700 border border-slate-200 rounded-xl px-3 py-2 bg-white focus:outline-none focus:border-[#2B49F8]";

export function FranchiseSupportView() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<TicketStatus | "">("");
  const [priority, setPriority] = useState<TicketPriority | "">("");
  const [openId, setOpenId] = useState<string | null>(null);

  const ticketsQuery = useQuery(
    rpc.support.listAll.queryOptions({
      input: {
        page,
        pageSize: PAGE_SIZE,
        ...(status === "" ? {} : { status }),
        ...(priority === "" ? {} : { priority }),
      },
    }),
  );

  const staffQuery = useQuery(
    franchiseStaffQueries.list({
      page: 1,
      pageSize: 100,
      isActive: true,
    }),
  );

  const assignStaffMutation = useMutation(
    rpc.support.update.mutationOptions({
      meta: { successMessage: "Ticket assignment updated" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: rpc.support.listAll.key(),
        });
        await queryClient.invalidateQueries({
          queryKey: rpc.support.get.key(),
        });
      },
    }),
  );

  const staffOptions = useMemo(
    () =>
      (staffQuery.data?.items ?? []).map((member) => ({
        userId: member.userId,
        fullName: member.fullName,
      })),
    [staffQuery.data],
  );

  const staffNameByUserId = useMemo(() => {
    const map = new Map<string, string>();
    for (const member of staffOptions) {
      map.set(member.userId, member.fullName);
    }
    return map;
  }, [staffOptions]);

  const { data } = ticketsQuery;
  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        icon={LifeBuoy}
        title="Support Tickets"
        description="Manage help requests raised under your franchise, reply to customers and partners, and delegate to staff."
        badge={
          data !== undefined && (
            <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
              {data.total} {data.total === 1 ? "ticket" : "tickets"}
            </span>
          )
        }
        actions={
          <>
            <select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => {
                setStatus(
                  TicketStatus.values.find((v) => v === e.target.value) ?? "",
                );
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="">All statuses</option>
              {TicketStatus.values.map((v) => (
                <option key={v} value={v}>
                  {v.replaceAll("_", " ")}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by priority"
              value={priority}
              onChange={(e) => {
                setPriority(
                  TicketPriority.values.find((v) => v === e.target.value) ?? "",
                );
                setPage(1);
              }}
              className={selectClass}
            >
              <option value="">All priorities</option>
              {TicketPriority.values.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {ticketsQuery.isLoading && <LoadingState label="Loading support tickets..." />}

        {ticketsQuery.isError && (
          <ErrorState
            message={ticketsQuery.error.message}
            onRetry={() => {
              void ticketsQuery.refetch();
            }}
          />
        )}

        {!ticketsQuery.isLoading && !ticketsQuery.isError && items.length === 0 && (
          <EmptyState
            icon={LifeBuoy}
            title="No support tickets found"
            description="Support tickets linked to your franchise bookings or service areas will appear here."
          />
        )}

        {!ticketsQuery.isLoading && !ticketsQuery.isError && items.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-3">Subject</th>
                  <th className="px-4 py-3">From</th>
                  <th className="px-4 py-3">Assigned Staff</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {items.map((ticket) => {
                  const assignedName =
                    ticket.assignedStaffId === null
                      ? null
                      : (staffNameByUserId.get(ticket.assignedStaffId) ??
                        "Assigned Staff");

                  return (
                    <tr
                      key={ticket.id}
                      onClick={() => {
                        setOpenId(ticket.id);
                      }}
                      className="cursor-pointer transition-colors hover:bg-slate-50/70"
                    >
                      <td className="max-w-xs px-6 py-3.5">
                        <p className="truncate font-bold text-slate-800">
                          {ticket.subject}
                        </p>
                        {ticket.bookingNumber !== null && (
                          <p className="mt-0.5 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-slate-400">
                            <CalendarCheck size={11} className="text-[#2B49F8]" />
                            Booking {ticket.bookingNumber}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="inline-flex items-center gap-1 font-semibold text-slate-700">
                          <UserRound size={13} className="text-slate-400" />
                          {ticket.userName}
                        </p>
                        <p className="text-xs capitalize text-slate-400">
                          {ticket.userRole}
                        </p>
                      </td>
                      <td
                        className="px-4 py-3.5"
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Assign staff to ${ticket.subject}`}
                            value={ticket.assignedStaffId ?? ""}
                            disabled={assignStaffMutation.isPending}
                            onChange={(e) => {
                              const { value } = e.target;
                              assignStaffMutation.mutate({
                                ticketId: ticket.id,
                                assignedStaffId: value === "" ? null : value,
                              });
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-[#2B49F8] focus:outline-none disabled:opacity-50"
                          >
                            <option value="">Unassigned</option>
                            {staffOptions.map((member) => (
                              <option key={member.userId} value={member.userId}>
                                {member.fullName}
                              </option>
                            ))}
                          </select>
                          {assignedName !== null && (
                            <span
                              title={assignedName}
                              className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700"
                            >
                              <UserCheck size={10} />
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <TicketPriorityBadge priority={ticket.priority} />
                      </td>
                      <td className="px-4 py-3.5">
                        <TicketStatusBadge status={ticket.status} />
                      </td>
                      <td className="whitespace-nowrap px-6 py-3.5 text-xs font-medium text-slate-500">
                        {formatWhen(ticket.updatedAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {data !== undefined && items.length > 0 && (
          <div className="border-t border-slate-100 px-6 py-3">
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              pageSize={PAGE_SIZE}
              totalItems={data.total}
              itemsCount={items.length}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {openId !== null && (
        <TicketThread
          ticketId={openId}
          isAdmin
          staffOptions={staffOptions}
          onClose={() => {
            setOpenId(null);
          }}
        />
      )}
    </div>
  );
}
