import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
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
  TicketPriorityBadge,
  TicketStatusBadge,
  formatWhen,
} from "@shared/components/support/ticket-badges";

type Props = { ticketId: string; isAdmin?: boolean; onClose: () => void };

const selectClass =
  "text-xs font-semibold border border-slate-200 rounded-lg px-2 py-1.5 bg-white";

// Conversation for one ticket. Shared by customer, partner and admin.
const TicketThread = ({ ticketId, isAdmin = false, onClose }: Props) => {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const [message, setMessage] = useState("");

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
  const closeMutation = useMutation(
    rpc.support.close.mutationOptions({
      meta: { successMessage: "Ticket closed" },
      onSuccess: refresh,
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
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            {ticket?.subject ?? "Ticket"}
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            {ticket ? `Opened ${formatWhen(ticket.createdAt)}` : "Loading..."}
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex justify-center py-10 text-slate-400">
            <Loader2 size={20} className="animate-spin" />
          </div>
        )}

        {ticket && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <TicketStatusBadge status={ticket.status} />
              <TicketPriorityBadge priority={ticket.priority} />

              {isAdmin && (
                <>
                  <select
                    aria-label="Status"
                    value={ticket.status}
                    disabled={updateMutation.isPending}
                    onChange={(e) => {
                      const status = TicketStatus.values.find(
                        (v) => v === e.target.value,
                      );
                      if (status !== undefined) {
                        updateMutation.mutate({ ticketId, status });
                      }
                    }}
                    className={`${selectClass} ml-auto`}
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
                    disabled={updateMutation.isPending}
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
                </>
              )}

              {!isAdmin && !isClosed && (
                <button
                  type="button"
                  disabled={closeMutation.isPending}
                  onClick={() => {
                    closeMutation.mutate({ id: ticketId });
                  }}
                  className="ml-auto text-xs font-bold text-slate-500 hover:text-red-600 disabled:opacity-50"
                >
                  Close ticket
                </button>
              )}
            </div>

            {ticket.bookingNumber !== null && (
              <p className="text-xs font-semibold text-slate-500">
                Booking: {ticket.bookingNumber}
              </p>
            )}

            <p className="text-sm text-slate-700 bg-slate-50 border border-slate-100 rounded-xl p-3 whitespace-pre-wrap">
              {ticket.description}
            </p>

            <ul className="space-y-3">
              {ticket.messages.map((m) => {
                const mine = m.senderId === session?.user.id;
                return (
                  <li
                    key={m.id}
                    className={`flex flex-col ${mine ? "items-end" : "items-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm whitespace-pre-wrap ${
                        mine
                          ? "bg-[#ff8f00] text-white"
                          : "bg-slate-100 text-slate-800"
                      }`}
                    >
                      {m.message}
                    </div>
                    <span className="mt-1 text-[10px] text-slate-400">
                      {m.senderRole === "admin" ? "Support" : m.senderName} ·{" "}
                      {formatWhen(m.createdAt)}
                    </span>
                  </li>
                );
              })}
            </ul>

            {isClosed ? (
              <p className="text-xs text-center text-slate-400">
                This ticket is closed.
              </p>
            ) : (
              <form
                className="flex items-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (message.trim() !== "") {
                    replyMutation.mutate({ ticketId, message: message.trim() });
                  }
                }}
              >
                <textarea
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                  }}
                  rows={2}
                  maxLength={5000}
                  placeholder="Write a reply..."
                  className="flex-1 text-sm border border-slate-200 rounded-xl p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button
                  type="submit"
                  disabled={replyMutation.isPending || message.trim() === ""}
                  aria-label="Send reply"
                  className="p-3 rounded-xl bg-[#ff8f00] text-white hover:bg-[#e68000] disabled:opacity-50"
                >
                  {replyMutation.isPending ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}
                </button>
              </form>
            )}
            {replyMutation.isError && (
              <p className="text-xs font-semibold text-red-600">
                {replyMutation.error.message}
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default TicketThread;
