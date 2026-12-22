import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Loader2, RotateCw } from "lucide-react";
import { rpc } from "@shared/lib/rpc";
import type { StartOtpStatusOutput } from "@repo/schemas/booking-start-otp";
import { START_OTP_LENGTH } from "@repo/shared/start-otp";
import { formatDateTime } from "@/components/partner/booking/booking-format";

type StartCodeSectionProps = {
  bookingId: string;
  status: StartOtpStatusOutput;
  code: string;
  onCodeChange: (code: string) => void;
  /** Shown under the field: a missing code, or the server's answer to a wrong one. */
  error: string | null;
  inputRef: RefObject<HTMLInputElement | null>;
};

/** One status line for screen readers too, so it does not change every second. */
function statusLine(status: StartOtpStatusOutput, now: number) {
  if (!status.sent) {
    return { text: "No code sent yet.", bad: false };
  }
  if (status.attemptsLeft === 0) {
    return { text: "Too many wrong codes. Send a new one.", bad: true };
  }
  if (status.expiresAt !== null && status.expiresAt.getTime() <= now) {
    return { text: "This code has expired. Send a new one.", bad: true };
  }
  const tries = `${status.attemptsLeft} ${status.attemptsLeft === 1 ? "try" : "tries"} left`;
  return {
    text:
      status.expiresAt === null
        ? tries
        : `Valid until ${formatDateTime(status.expiresAt)} · ${tries}`,
    bad: false,
  };
}

function resendLabel(status: StartOtpStatusOutput, secondsLeft: number) {
  if (!status.sent) {
    return "Send code";
  }
  if (status.resendsLeft === 0) {
    return "No more codes";
  }
  if (secondsLeft > 0) {
    return `Resend in ${secondsLeft}s`;
  }
  return "Resend code";
}

/**
 * After "I've arrived" the customer gets a code. The partner types it here and the job
 * starts only with the right one (the server checks it).
 */
export function StartCodeSection({
  bookingId,
  status,
  code,
  onCodeChange,
  error,
  inputRef,
}: StartCodeSectionProps) {
  const queryClient = useQueryClient();

  // Ticks every second for the resend countdown and the expiry line.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => {
      clearInterval(timer);
    };
  }, []);

  const resend = useMutation(
    rpc.bookings.resendStartOtp.mutationOptions({
      meta: { successMessage: "Code sent to the customer" },
      onSuccess: async () => {
        onCodeChange("");
        await queryClient.invalidateQueries({
          queryKey: rpc.bookings.getStartOtpStatus.key(),
        });
      },
    }),
  );

  const waitUntil = status.resendAvailableAt?.getTime() ?? 0;
  const secondsLeft = Math.max(0, Math.ceil((waitUntil - now) / 1000));
  const canResend =
    secondsLeft === 0 && status.resendsLeft > 0 && !resend.isPending;
  const line = statusLine(status, now);
  const shownError = error ?? resend.error?.message ?? null;

  return (
    <section
      aria-labelledby="start-code-title"
      className="space-y-3 rounded-2xl border border-orange-200 bg-orange-50/50 p-4"
    >
      <div className="flex items-start gap-2.5">
        <KeyRound
          size={16}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-[#ff8c00]"
        />
        <div>
          <h3 id="start-code-title" className="text-sm font-bold text-slate-800">
            Start code
          </h3>
          <p className="mt-0.5 text-xs leading-5 text-slate-600">
            {status.sent
              ? "We sent a code to the customer. Ask them for it and enter it below to start the job."
              : "Send a code to the customer, then ask them for it to start the job."}
          </p>
        </div>
      </div>

      {status.sent && (
        <div>
          <label
            htmlFor="start-code"
            className="mb-1.5 block text-xs font-bold text-slate-700"
          >
            Code from the customer
          </label>
          <input
            ref={inputRef}
            id="start-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={START_OTP_LENGTH}
            value={code}
            onChange={(e) => {
              // Pasted "424 242" or "Code: 424242" still works: keep the digits only.
              onCodeChange(
                e.target.value.replaceAll(/\D/gu, "").slice(0, START_OTP_LENGTH),
              );
            }}
            aria-invalid={error === null ? undefined : true}
            aria-describedby={
              shownError === null ? "start-code-status" : "start-code-error start-code-status"
            }
            className={`w-full rounded-xl border bg-white px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.5em] text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-[#ff8f00]/30 ${
              error === null
                ? "border-slate-200 focus:border-[#ff8f00]"
                : "border-rose-400 focus:border-rose-500"
            }`}
          />
        </div>
      )}

      {shownError !== null && (
        <p id="start-code-error" className="text-xs font-semibold text-rose-600">
          {shownError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <output
          id="start-code-status"
          aria-atomic="true"
          className={`block text-xs ${line.bad ? "font-semibold text-rose-600" : "text-slate-600"}`}
        >
          {line.text}
        </output>
        <button
          type="button"
          disabled={!canResend}
          onClick={() => {
            resend.mutate({ bookingId });
          }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-orange-700 transition-colors hover:bg-orange-100 disabled:cursor-not-allowed disabled:text-slate-500 disabled:hover:bg-transparent"
        >
          {resend.isPending ? (
            <Loader2 size={14} aria-hidden="true" className="animate-spin" />
          ) : (
            <RotateCw size={14} aria-hidden="true" />
          )}
          {resendLabel(status, secondsLeft)}
        </button>
      </div>
    </section>
  );
}
