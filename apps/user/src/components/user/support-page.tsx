import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Bell,
  CalendarCheck,
  ChevronRight,
  LifeBuoy,
  Loader2,
  MessageSquareText,
  Plus,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import Pagination from "@shared/components/pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import {
  TicketStatusBadge,
  formatWhen,
} from "@shared/components/support/ticket-badges";
import UserTicketThread from "@/components/user/user-ticket-thread";

const PAGE_SIZE = 10;
const inputClass =
  "w-full text-sm border border-slate-200 bg-slate-50/50 rounded-xl px-3.5 py-2.5 text-slate-800 focus:bg-white focus:border-[#ff8c00] focus:outline-none focus:ring-2 focus:ring-[#ff8c00]/20 transition";

const NewTicketDialog = ({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (id: string) => void;
}) => {
  const queryClient = useQueryClient();
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [bookingId, setBookingId] = useState("");

  const bookingsQuery = useQuery(
    rpc.bookings.getMyBookings.queryOptions({
      input: { page: 1, pageSize: 50 },
    }),
  );
  const bookingOptions = (bookingsQuery.data?.items ?? []).map((b) => ({
    id: b.id,
    label: `${b.bookingNumber} · ${b.status.replaceAll("_", " ")}`,
  }));

  const createMutation = useMutation(
    rpc.support.create.mutationOptions({
      meta: { successMessage: "Ticket created" },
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
      <DialogContent className="w-[calc(100%-1.5rem)] max-h-[85dvh] overflow-y-auto overflow-x-hidden rounded-2xl p-4 sm:max-w-md sm:p-6 bg-white border border-slate-100 shadow-2xl">
        <DialogHeader className="text-left">
          <DialogTitle className="text-slate-900 font-bold text-lg">
            New Support Ticket
          </DialogTitle>
          <DialogDescription className="text-slate-500 text-xs sm:text-sm">
            Tell us what went wrong. We reply here and notify you right away.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4 pt-1"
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
              htmlFor="ticket-booking"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
            >
              Related Booking (Optional)
            </label>
            <select
              id="ticket-booking"
              aria-label="Related booking"
              value={bookingId}
              onChange={(e) => {
                setBookingId(e.target.value);
              }}
              className={inputClass}
            >
              <option value="">Not about a specific booking</option>
              {bookingOptions.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ticket-subject"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
            >
              Subject
            </label>
            <input
              id="ticket-subject"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
              }}
              maxLength={200}
              required
              placeholder="e.g. Issue with scheduled visit or billing"
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="ticket-description"
              className="block text-[11px] font-bold uppercase tracking-wider text-slate-400"
            >
              Description
            </label>
            <textarea
              id="ticket-description"
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
              }}
              maxLength={5000}
              required
              rows={5}
              placeholder="Describe the problem in detail..."
              className={inputClass}
            />
          </div>

          {createMutation.isError && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-600">
              {createMutation.error.message}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              disabled={createMutation.isPending}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                createMutation.isPending ||
                subject.trim() === "" ||
                description.trim() === ""
              }
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#ff8c00] px-4 py-2.5 text-xs font-bold text-white shadow-sm shadow-orange-500/20 transition hover:bg-[#e67300] disabled:opacity-50"
            >
              {createMutation.isPending && (
                <Loader2 size={14} className="animate-spin" />
              )}
              {createMutation.isPending ? "Submitting..." : "Submit Ticket"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const SupportPage = () => {
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, isLoading } = useQuery(
    rpc.support.listMine.queryOptions({ input: { page, pageSize: PAGE_SIZE } }),
  );
  const items = data?.items ?? [];

  return (
    <div className="min-h-[80vh] bg-slate-50/60 py-6 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Hero Header */}
        <section className="relative overflow-hidden rounded-3xl bg-[#111820] p-6 sm:p-8 text-white shadow-xl">
          <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-[#ff8c00]/20 blur-3xl" />
          <div className="pointer-events-none absolute -left-16 -bottom-20 h-52 w-52 rounded-full bg-orange-400/10 blur-3xl" />

          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-300 ring-1 ring-white/10">
                <LifeBuoy size={12} className="text-[#ff8c00]" /> Customer Care
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Help &amp; Support
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
                Have a question about a booking, refund, or service partner?
                Open a ticket and track every reply right here.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setCreating(true);
              }}
              className="inline-flex w-full sm:w-auto shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ff8c00] to-[#e67300] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:brightness-105 active:scale-[0.98]"
            >
              <Plus size={16} /> New Ticket
            </button>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Tickets List */}
          <section className="lg:col-span-8 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-xs space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                  Your Tickets
                </h2>
                <p className="text-xs text-slate-400">
                  Select a ticket to view the conversation or reply
                </p>
              </div>
              {data !== undefined && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                  {data.total} {data.total === 1 ? "ticket" : "tickets"}
                </span>
              )}
            </div>

            {isLoading && (
              <div className="flex flex-col items-center justify-center gap-2 py-12 text-slate-400">
                <Loader2 size={22} className="animate-spin text-[#ff8c00]" />
                <span className="text-xs font-medium">Loading tickets...</span>
              </div>
            )}

            {!isLoading && items.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-12 text-center">
                <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-100">
                  <LifeBuoy size={26} strokeWidth={1.7} />
                </div>
                <p className="text-base font-bold text-slate-900">
                  No tickets yet.
                </p>
                <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
                  Need assistance with an order or account question? Raise a new
                  support ticket and our team will respond shortly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCreating(true);
                  }}
                  className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#ff8c00] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#e67300]"
                >
                  <Plus size={14} /> Create Support Ticket
                </button>
              </div>
            )}

            {!isLoading && items.length > 0 && (
              <ul className="space-y-3">
                {items.map((t) => (
                  <li key={t.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenId(t.id);
                      }}
                      className="group w-full rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 text-left transition hover:border-orange-200 hover:bg-white hover:shadow-xs flex items-center justify-between gap-3"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-100">
                          <MessageSquareText size={17} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 truncate group-hover:text-[#e67300] transition">
                            {t.subject}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            Updated {formatWhen(t.updatedAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <TicketStatusBadge status={t.status} />
                        <ChevronRight
                          size={16}
                          className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#ff8c00]"
                        />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {data !== undefined && items.length > 0 && (
              <div className="pt-2">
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
          </section>

          {/* Right Guidance & Quick Links */}
          <aside className="lg:col-span-4 space-y-4">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                How Support Works
              </h3>

              <ul className="space-y-3.5">
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-100">
                    <CalendarCheck size={15} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Link Your Booking
                    </p>
                    <p className="text-xs text-slate-500">
                      Attach a specific booking ID so our team sees full context immediately.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
                    <Bell size={15} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Instant Reply Alerts
                    </p>
                    <p className="text-xs text-slate-500">
                      Get notified in real time whenever our support team posts an update.
                    </p>
                  </div>
                </li>

                <li className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 ring-1 ring-slate-200/70">
                    <ShieldCheck size={15} />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      Track Resolution
                    </p>
                    <p className="text-xs text-slate-500">
                      View open, answered, and closed tickets all in one place.
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                to="/booking"
                className="group flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-orange-200 hover:bg-orange-50/40"
              >
                <div className="space-y-1">
                  <CalendarCheck size={17} className="text-[#ff8c00]" />
                  <p className="text-xs font-bold text-slate-800">Bookings</p>
                </div>
                <ArrowRight
                  size={14}
                  className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#ff8c00]"
                />
              </Link>

              <Link
                to="/wallet"
                className="group flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-orange-200 hover:bg-orange-50/40"
              >
                <div className="space-y-1">
                  <Wallet size={17} className="text-[#ff8c00]" />
                  <p className="text-xs font-bold text-slate-800">My Wallet</p>
                </div>
                <ArrowRight
                  size={14}
                  className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#ff8c00]"
                />
              </Link>
            </div>
          </aside>
        </div>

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
          <UserTicketThread
            ticketId={openId}
            onClose={() => {
              setOpenId(null);
            }}
          />
        )}
      </div>
    </div>
  );
};

export default SupportPage;
