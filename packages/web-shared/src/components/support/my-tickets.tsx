import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LifeBuoy, Loader2, Plus } from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import { authClient } from "@shared/lib/auth-client";
import Pagination from "@shared/components/pagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@shared/components/ui/dialog";
import { TicketStatusBadge, formatWhen } from "@shared/components/support/ticket-badges";
import TicketThread from "@shared/components/support/ticket-thread";

const PAGE_SIZE = 10;
const inputClass =
  "w-full text-sm border border-slate-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500";

// Bookings this user can attach to a ticket: own bookings (customer) or
// assigned jobs (partner). The server re-checks ownership.
const useBookingOptions = () => {
  const { data: session } = authClient.useSession();
  const isPartner = session?.user.role === "partner";
  const input = { page: 1, pageSize: 50 };

  const mine = useQuery({
    ...rpc.bookings.getMyBookings.queryOptions({ input }),
    enabled: session !== undefined && session !== null && !isPartner,
  });
  const assigned = useQuery({
    ...rpc.bookings.getMyAssignments.queryOptions({ input }),
    enabled: isPartner,
  });

  return isPartner
    ? (assigned.data?.items ?? []).map((a) => ({
        id: a.bookingId,
        label: `${a.booking.bookingNumber} · ${a.booking.status.replaceAll("_", " ")}`,
      }))
    : (mine.data?.items ?? []).map((b) => ({
        id: b.id,
        label: `${b.bookingNumber} · ${b.status.replaceAll("_", " ")}`,
      }));
};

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
  const bookingOptions = useBookingOptions();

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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-slate-900 font-bold">
            New support ticket
          </DialogTitle>
          <DialogDescription className="text-slate-400 text-sm">
            Tell us what went wrong. We reply here and by notification.
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate({
              subject: subject.trim(),
              description: description.trim(),
              ...(bookingId === "" ? {} : { bookingId }),
            });
          }}
        >
          <select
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
          <input
            value={subject}
            onChange={(e) => {
              setSubject(e.target.value);
            }}
            maxLength={200}
            required
            placeholder="Subject"
            className={inputClass}
          />
          <textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
            }}
            maxLength={5000}
            required
            rows={5}
            placeholder="Describe the problem"
            className={inputClass}
          />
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
            className="w-full text-sm font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] disabled:opacity-50 py-2.5 rounded-xl"
          >
            {createMutation.isPending ? "Submitting..." : "Submit ticket"}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Customer and partner "Help & support" page body.
const MyTickets = () => {
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, isLoading } = useQuery(
    rpc.support.listMine.queryOptions({ input: { page, pageSize: PAGE_SIZE } }),
  );

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Help & support</h1>
          <p className="text-sm text-slate-500">Your tickets and replies.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCreating(true);
          }}
          className="flex items-center gap-1.5 text-sm font-bold text-white bg-[#ff8f00] hover:bg-[#e68000] px-4 py-2 rounded-xl"
        >
          <Plus size={15} /> New ticket
        </button>
      </div>

      {isLoading && (
        <div className="flex justify-center py-12 text-slate-400">
          <Loader2 className="animate-spin" size={20} />
        </div>
      )}

      {data?.items.length === 0 && (
        <div className="text-center py-14 text-slate-400">
          <LifeBuoy className="mx-auto mb-2" size={28} />
          <p className="text-sm font-medium">No tickets yet.</p>
        </div>
      )}

      <ul className="space-y-2">
        {data?.items.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => {
                setOpenId(t.id);
              }}
              className="w-full text-left bg-white border border-slate-200 hover:border-slate-300 rounded-xl p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {t.subject}
                </p>
                <p className="text-xs text-slate-400">
                  Updated {formatWhen(t.updatedAt)}
                </p>
              </div>
              <TicketStatusBadge status={t.status} />
            </button>
          </li>
        ))}
      </ul>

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
};

export default MyTickets;
