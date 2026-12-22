import { useQuery } from "@tanstack/react-query";
import { KeyRound } from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
import { formatDateTime } from "@/components/user/booking/booking-format";

/**
 * While the partner is at the door: the code the customer tells them to start the job.
 * Shown only when the server has the start code switched on.
 */
const StartCodeCard = ({ bookingId }: { bookingId: string }) => {
  const { data } = useQuery({
    ...rpc.bookings.getStartOtp.queryOptions({ input: { id: bookingId } }),
    // The partner can send a new code: keep this one fresh while the booking is open.
    refetchInterval: pollEvery(10_000, 3),
  });

  if (data === undefined || !data.enabled) {
    return null;
  }

  if (data.code === null || data.expiresAt === null) {
    return (
      <output className="block rounded-2xl border border-orange-200 bg-orange-50 p-4 text-sm text-slate-700">
        Your partner is at your door. Your start code will show here as soon as
        they send it.
      </output>
    );
  }

  return (
    <section
      aria-labelledby="start-code-heading"
      className="rounded-2xl border border-orange-200 bg-orange-50 p-4"
    >
      <h3
        id="start-code-heading"
        className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-800"
      >
        <KeyRound size={13} aria-hidden="true" />
        Job start code
      </h3>
      {/* A new code (partner resent it) is read out without moving focus. */}
      <p aria-live="polite" aria-atomic="true" className="mt-2">
        <span
          aria-hidden="true"
          className="font-mono text-3xl font-extrabold tracking-[0.35em] text-slate-900"
        >
          {data.code}
        </span>
        {/* Digit by digit, so a screen reader does not read it as one big number. */}
        <span className="sr-only">{data.code.split("").join(" ")}</span>
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-700">
        Tell this code to your partner when you are ready for the job to begin.
        Do not share it with anyone else.
      </p>
      <p className="mt-1 text-xs text-slate-600">
        Valid until {formatDateTime(data.expiresAt)}
      </p>
    </section>
  );
};

export default StartCodeCard;
