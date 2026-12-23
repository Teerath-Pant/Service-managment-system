import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, Loader2, Lock, Send } from "lucide-react";
import { TicketPriority, TicketStatus } from "@repo/shared/enums";
import { rpc } from "@shared/lib/rpc";
import { authClient } from "@shared/lib/auth-client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@shared/components/ui/alert-dialog";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
  formatWhen,
} from "@shared/components/support/ticket-badges";

type FranchiseOption = { id: string; name: string };
type StaffOption = { userId: string; fullName: string };

type Props = {
  ticketId: string;
  isAdmin?: boolean;
  franchiseOptions?: FranchiseOption[];
  staffOptions?: StaffOption[];
  onClose: () => void;
};

const selectClass =
  "text-xs font-semibold border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:border-[#ff8c00]";

function formatSenderLabel(senderRole: string, senderName: string) {
  if (senderRole === "admin") {
    return "Support";
  }
  if (senderRole === "franchise" || senderRole === "staff") {
    return `${senderName} · Support`;
  }
  return senderName;
}

// Conversation for one ticket. Shared by customer, partner and admin.
const TicketThread = ({
  ticketId,
  isAdmin = false,
  franchiseOptions,
  staffOptions,
  onClose,
}: Props) => {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const [message, setMessage] = useState("");
  // A change waiting for "are you sure?": reopening, or moving franchise.
  const [confirming, setConfirming] = useState<{
    title: string;
    description: string;
    action: string;
    change: { status: "open" } | { franchiseId: string };
  } | null>(null);

  const ticketQuery = rpc.support.get.queryOptions({ input: { id: ticketId } });
  const { data: ticket, isLoading } = useQuery(ticketQuery);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ticketQuery.queryKey });
    await queryClient.invalidateQueries({ queryKey: rpc.support.listMine.key() });
    await queryClient.invalidateQueries({ queryKey: rpc.support.listAll.key() });
  };

  const replyMutation = useMutation(
    rpc.support.reply.mutationOptions({
      onSuccess: async () => {
        setMessage("");
        await refresh();
      },
    }),
  );
  const updateMutation = useMutation(
    rpc.support.update.mutationOptions({
      meta: { successMessage: "Ticket updated" },
      onSuccess: refresh,
    }),
  );

  const isClosed = ticket?.status === "closed";

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="flex flex-col w-[calc(100%-1.5rem)] sm:max-w-xl max-h-[85dvh] sm:max-h-[88vh] overflow-hidden rounded-2xl p-0 gap-0 bg-white border border-slate-100 shadow-2xl">
        {/* Pinned Header */}
        <div className="shrink-0 border-b border-slate-100 bg-white px-4 py-4 pr-12 sm:px-6 space-y-2.5">
          <DialogHeader className="text-left">
            <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 wrap-break-word">
              {ticket?.subject ?? "Ticket"}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-400">
              {ticket ? `Opened ${formatWhen(ticket.createdAt)}` : "Loading..."}
            </DialogDescription>
          </DialogHeader>

          {ticket && (
            <div className="flex flex-wrap items-center gap-2">
              <TicketStatusBadge status={ticket.status} />
              <TicketPriorityBadge priority={ticket.priority} />

              {ticket.bookingNumber !== null && (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                  <CalendarCheck size={11} className="text-[#ff8c00]" />
                  {ticket.bookingNumber}
                </span>
              )}

              {isAdmin && (
                <div className="flex flex-wrap items-center gap-2 ml-auto">
                  {franchiseOptions !== undefined &&
                    franchiseOptions.length > 0 && (
                      <select
                        aria-label="Franchise"
                        value={ticket.franchiseId ?? ""}
                        disabled={updateMutation.isPending || isClosed}
                        onChange={(e) => {
                          const { value } = e.target;
                          const target = franchiseOptions.find(
                            (f) => f.id === value,
                          );
                          // Moving a ticket clears its assigned staff, so it is asked first.
                          if (
                            target !== undefined &&
                            value !== ticket.franchiseId
                          ) {
                            setConfirming({
                              title: `Move this ticket to ${target.name}?`,
                              description: "Its assigned staff will be cleared.",
                              action: "Move ticket",
                              change: { franchiseId: value },
                            });
                          }
                        }}
                        className={selectClass}
                      >
                        <option value="" disabled>
                          Assign franchise...
                        </option>
                        {franchiseOptions.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                    )}
                  {staffOptions !== undefined && ticket.franchiseId !== null && (
                    <select
                      aria-label="Assigned Staff"
                      value={ticket.assignedStaffId ?? ""}
                      disabled={updateMutation.isPending || isClosed}
                      onChange={(e) => {
                        const { value } = e.target;
                        updateMutation.mutate({
                          ticketId,
                          assignedStaffId: value === "" ? null : value,
                        });
                      }}
                      className={selectClass}
                    >
                      <option value="">Unassigned staff</option>
                      {staffOptions.map((member) => (
                        <option key={member.userId} value={member.userId}>
                          {member.fullName}
                        </option>
                      ))}
                    </select>
                  )}
                  <select
                    aria-label="Status"
                    value={ticket.status}
                    disabled={updateMutation.isPending || isClosed}
                    onChange={(e) => {
                      const status = TicketStatus.values.find(
                        (v) => v === e.target.value,
                      );
                      if (status !== undefined) {
                        updateMutation.mutate({ ticketId, status });
                      }
                    }}
                    className={selectClass}
                  >
                    {TicketStatus.values.map((v) => (
                      <option key={v} value={v}>
                        {v.replaceAll("_", " ")}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Priority"
                    value={ticket.priority}
                    disabled={updateMutation.isPending || isClosed}
                    onChange={(e) => {
                      const priority = TicketPriority.values.find(
                        (v) => v === e.target.value,
                      );
                      if (priority !== undefined) {
                        updateMutation.mutate({ ticketId, priority });
                      }
                    }}
                    className={selectClass}
                  >
                    {TicketPriority.values.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                  {isClosed && (
                    <button
                      type="button"
                      disabled={updateMutation.isPending}
                      onClick={() => {
                        setConfirming({
                          title: "Reopen this closed ticket?",
                          description: "The customer or partner will be told.",
                          action: "Reopen ticket",
                          change: { status: "open" },
                        });
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-[#e67300] disabled:opacity-50"
                    >
                      Reopen ticket
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Chat Thread */}
        <div className="flex-1 overflow-y-auto overscroll-contain bg-slate-50/50 px-4 py-4 sm:px-6 space-y-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300/80 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400">
          {isLoading && (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-400">
              <Loader2 size={22} className="animate-spin text-[#ff8f00]" />
              <span className="text-xs font-medium">Loading conversation...</span>
            </div>
          )}

          {ticket && (
            <>
              <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-2xs">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Issue Description
                </p>
                <p className="mt-1 text-sm text-slate-700 whitespace-pre-wrap wrap-break-word">
                  {ticket.description}
                </p>
              </div>

              {ticket.messages.length === 0 ? (
                <p className="py-6 text-center text-xs font-medium text-slate-400">
                  No replies yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {ticket.messages.map((m) => {
                    const mine = m.senderId === session?.user.id;
                    return (
                      <li
                        key={m.id}
                        className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-wrap wrap-break-word ${
                            mine
                              ? "rounded-br-md bg-[#ff8f00] text-white shadow-xs"
                              : "rounded-bl-md border border-slate-200/80 bg-white text-slate-800 shadow-2xs"
                          }`}
                        >
                          {m.message}
                        </div>
                        <span className="mt-1 px-1 text-[10px] font-medium text-slate-400">
                          {formatSenderLabel(m.senderRole, m.senderName)} ·{" "}
                          {formatWhen(m.createdAt)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </>
          )}
        </div>

        {/* Pinned Reply Composer */}
        {ticket && (
          <div className="shrink-0 border-t border-slate-100 bg-white px-4 py-3 sm:px-6">
            {isClosed ? (
              <p className="flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-slate-400">
                <Lock size={13} /> This ticket is closed.
              </p>
            ) : (
              <form
                className="space-y-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (message.trim() !== "") {
                    replyMutation.mutate({
                      ticketId,
                      message: message.trim(),
                    });
                  }
                }}
              >
                <div className="flex items-end gap-2">
                  <textarea
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                    }}
                    rows={2}
                    maxLength={5000}
                    placeholder="Write a reply..."
                    className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-800 focus:border-[#ff8f00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff8f00]/20"
                  />
                  <button
                    type="submit"
                    disabled={replyMutation.isPending || message.trim() === ""}
                    aria-label="Send reply"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ff8f00] text-white shadow-sm shadow-orange-500/20 transition hover:bg-[#e68000] disabled:opacity-50"
                  >
                    {replyMutation.isPending ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Send size={16} />
                    )}
                  </button>
                </div>

                {replyMutation.isError && (
                  <p className="text-xs font-semibold text-red-600">
                    {replyMutation.error.message}
                  </p>
                )}
              </form>
            )}
          </div>
        )}
      </DialogContent>

      <AlertDialog
        open={confirming !== null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirming(null);
          }
        }}
      >
        <AlertDialogContent className="rounded-2xl bg-white p-5 sm:max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-bold text-slate-900">
              {confirming?.title}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-slate-500">
              {confirming?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <button
              type="button"
              onClick={() => {
                setConfirming(null);
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (confirming !== null) {
                  updateMutation.mutate({ ticketId, ...confirming.change });
                  setConfirming(null);
                }
              }}
              className="rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e67300]"
            >
              {confirming?.action}
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
};

export default TicketThread;
