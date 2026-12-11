import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, LifeBuoy, Loader2, Plus } from "lucide-react";
import Pagination from "@shared/components/pagination";
import {
  TicketStatusBadge,
  formatWhen,
} from "@shared/components/support/ticket-badges";
import TicketThread from "@shared/components/support/ticket-thread";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { rpc } from "@shared/lib/rpc";
import supportAnim from "@/assets/lottie/support.lottie";
import { LottieEmptyState } from "@/components/partner/shared/lottie-state";
import { PartnerPageHeader } from "@/components/partner/shared/page-header";

const PAGE_SIZE = 10;
const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 transition focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20";

export const Route = createFileRoute("/_panel/support")({
  component: PartnerSupportPage,
});

function NewTicketDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const queryClient = useQueryClient();
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [bookingId, setBookingId] = useState("");

  const assignedQuery = useQuery(
    rpc.bookings.getMyAssignments.queryOptions({
      input: { page: 1, pageSize: 50 },
    }),
  );

  const bookingOptions = (assignedQuery.data?.items ?? []).map((a) => ({
    id: a.bookingId,
    label: `${a.booking.bookingNumber} · ${a.booking.status.replaceAll("_", " ")}`,
  }));

  const createMutation = useMutation(
    rpc.support.create.mutationOptions({
      meta: { successMessage: "Support ticket created" },
      onSuccess: async (ticket) => {
        await queryClient.invalidateQueries({
          queryKey: rpc.support.listMine.key(),
        });
        onCreated(ticket.id);
      },
    }),
  );

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-bold text-slate-900">
            New Support Ticket
          </DialogTitle>
          <DialogDescription className="text-sm text-slate-500">
            Tell us what went wrong. Our team replies here and sends you a
            notification.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate({
              subject: subject.trim(),
              description: description.trim(),
              ...(bookingId === "" ? {} : { bookingId }),
            });
          }}
        >
          <div className="space-y-1.5">
            <label
              htmlFor="support-booking"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
            >
              Related Job (Optional)
            </label>
            <select
              id="support-booking"
              aria-label="Related booking"
              value={bookingId}
              onChange={(e) => {
                setBookingId(e.target.value);
              }}
              className={inputClass}
            >
              <option value="">Not about a specific job</option>
              {bookingOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="support-subject"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
            >
              Subject
            </label>
            <input
              id="support-subject"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
              }}
              maxLength={200}
              required
              placeholder="e.g. Payout pending or KYC query"
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="support-description"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
            >
              Description
            </label>
            <textarea
              id="support-description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
              }}
              maxLength={5000}
              required
              rows={4}
              placeholder="Describe the issue in detail..."
              className={inputClass}
            />
          </div>

          {createMutation.isError && (
            <p className="text-xs font-semibold text-red-600">
              {createMutation.error.message}
            </p>
          )}

          <button
            type="submit"
            disabled={
              createMutation.isPending ||
              subject.trim() === "" ||
              description.trim() === ""
            }
            className="w-full rounded-xl bg-[#ff8c00] py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-[#e67e00] disabled:opacity-50"
          >
            {createMutation.isPending ? "Submitting..." : "Submit Ticket"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PartnerSupportPage() {
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, isLoading } = useQuery(
    rpc.support.listMine.queryOptions({
      input: { page, pageSize: PAGE_SIZE },
    }),
  );

  return (
    <div className="space-y-6">
      <PartnerPageHeader
        icon={LifeBuoy}
        title="Support"
        description="Get help with bookings, payouts, or KYC verification."
        badge={
          data !== undefined && (
            <span className="rounded-full border border-orange-200/80 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#e67300]">
              {data.total} {data.total === 1 ? "ticket" : "tickets"}
            </span>
          )
        }
        actions={
          <button
            type="button"
            onClick={() => {
              setCreating(true);
            }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-all hover:bg-[#e67e00] active:scale-[0.98]"
          >
            <Plus size={15} />
            <span>New Ticket</span>
          </button>
        }
      />

      {isLoading && (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200/80 bg-white py-16 text-slate-400">
          <Loader2 size={22} className="animate-spin stroke-2" />
          <span className="text-xs font-medium">Loading support tickets…</span>
        </div>
      )}

      {!isLoading && (!data || data.items.length === 0) && (
        <LottieEmptyState
          animationData={supportAnim}
          title="No support tickets yet"
          description="Need help with a booking, payout, or KYC document? Create a ticket and our support team will assist you."
          action={
            <button
              type="button"
              onClick={() => {
                setCreating(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#e67e00]"
            >
              <Plus size={14} />
              <span>Create First Ticket</span>
            </button>
          }
        />
      )}

      {!isLoading && data !== undefined && data.items.length > 0 && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
            <ul className="divide-y divide-slate-100">
              {data.items.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setOpenId(t.id);
                    }}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/70"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {t.subject}
                      </p>
                      <p className="text-xs font-medium text-slate-400">
                        Last updated {formatWhen(t.updatedAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <TicketStatusBadge status={t.status} />
                      <ChevronRight size={16} className="text-slate-300" />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            pageSize={PAGE_SIZE}
            totalItems={data.total}
            itemsCount={data.items.length}
            onPageChange={setPage}
          />
        </div>
      )}

      {creating && (
        <NewTicketDialog
          onClose={() => {
            setCreating(false);
          }}
          onCreated={(id) => {
            setCreating(false);
            setOpenId(id);
          }}
        />
      )}

      {openId !== null && (
        <TicketThread
          ticketId={openId}
          onClose={() => {
            setOpenId(null);
          }}
        />
      )}
    </div>
  );
}
