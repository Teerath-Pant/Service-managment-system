import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarCheck, Loader2, Lock, Send } from "lucide-react";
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

type UserTicketThreadProps = {
  ticketId: string;
  onClose: () => void;
};

const UserTicketThread = ({ ticketId, onClose }: UserTicketThreadProps) => {
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const [message, setMessage] = useState("");

  const ticketQuery = rpc.support.get.queryOptions({ input: { id: ticketId } });
  const { data: ticket, isLoading } = useQuery(ticketQuery);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ticketQuery.queryKey });
    await queryClient.invalidateQueries({ queryKey: rpc.support.listMine.key() });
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
        {/* Fixed Header */}
        <div className="shrink-0 border-b border-slate-100 bg-white px-4 py-4 pr-12 sm:px-6 space-y-2.5">
          <DialogHeader className="text-left">
            <DialogTitle className="text-base sm:text-lg font-bold text-slate-900 wrap-break-word">
              {ticket ? ticket.subject : "Support Ticket"}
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

              {!isClosed && (
                <button
                  type="button"
                  disabled={closeMutation.isPending}
                  onClick={() => {
                    closeMutation.mutate({ id: ticketId });
                  }}
                  className="ml-auto rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                  {closeMutation.isPending ? "Closing..." : "Close ticket"}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Conversation */}
        <div className="flex-1 overflow-y-auto overscroll-contain bg-slate-50/50 px-4 py-4 sm:px-6 space-y-4">
          {isLoading && (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-400">
              <Loader2 size={22} className="animate-spin text-[#ff8c00]" />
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
                  No replies yet. Write below to follow up with support.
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
                              ? "rounded-br-md bg-[#ff8c00] text-white shadow-xs"
                              : "rounded-bl-md border border-slate-200/80 bg-white text-slate-800 shadow-2xs"
                          }`}
                        >
                          {m.message}
                        </div>
                        <span className="mt-1 px-1 text-[10px] font-medium text-slate-400">
                          {m.senderRole === "admin" ? "Support" : m.senderName} ·{" "}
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

        {/* Fixed Bottom Reply Bar */}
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
                    className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-800 focus:border-[#ff8c00] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#ff8c00]/20"
                  />
                  <button
                    type="submit"
                    disabled={replyMutation.isPending || message.trim() === ""}
                    aria-label="Send reply"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#ff8c00] text-white shadow-sm shadow-orange-500/20 transition hover:bg-[#e67300] disabled:opacity-50"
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
    </Dialog>
  );
};

export default UserTicketThread;
