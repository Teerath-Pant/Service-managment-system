import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { rpc } from "@shared/lib/rpc";
import { Clock, Loader2, MapPin, Send, XCircle } from "lucide-react";

const PINCODE = /^\d{6}$/;

/**
 * The pincode the partner works in. It cannot be edited here: a change is asked for and an
 * admin approves it, so a partner cannot hop between franchises on their own.
 */
const WorkAreaCard = ({
  postalCode,
  myProfileQueryKey,
}: {
  postalCode: string | null;
  myProfileQueryKey: ReturnType<typeof rpc.partners.profile.getMy.queryKey>;
}) => {
  const queryClient = useQueryClient();
  const requestQuery = rpc.partners.profile.getMyAreaRequest.queryOptions();
  const { data: request, isLoading } = useQuery(requestQuery);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: requestQuery.queryKey }),
      queryClient.invalidateQueries({ queryKey: myProfileQueryKey }),
    ]);
  };

  const requestMutation = useMutation(
    rpc.partners.profile.requestAreaChange.mutationOptions({
      meta: { successMessage: "Request sent to the admin" },
      onSuccess: async () => {
        setValue("");
        await refresh();
      },
    }),
  );
  const cancelMutation = useMutation(
    rpc.partners.profile.cancelAreaRequest.mutationOptions({
      meta: { successMessage: "Request cancelled" },
      onSuccess: refresh,
    }),
  );

  const pending = request?.status === "pending" ? request : null;
  const rejected = request?.status === "rejected" ? request : null;

  const submit = () => {
    const code = value.trim();
    if (!PINCODE.test(code)) {
      setError("Enter a 6-digit pincode");
      return;
    }
    setError("");
    requestMutation.mutate({ postalCode: code });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm md:p-8">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-orange-50 p-2.5 text-orange-500">
          <MapPin size={18} />
        </div>
        <div>
          <h3 className="text-sm font-bold text-slate-800">Work area</h3>
          <p className="text-xs text-slate-500">
            The pincode you take jobs in. It decides your franchise, so changing
            it needs the admin&apos;s approval.
          </p>
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 px-4 py-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Current pincode
        </p>
        <p className="text-lg font-bold text-slate-800">
          {postalCode ?? "Not recorded"}
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Loader2 size={13} className="animate-spin" /> Loading…
        </div>
      )}

      {pending && (
        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <div className="flex items-start gap-2 text-xs text-amber-800">
            <Clock size={14} className="mt-0.5 shrink-0" />
            <p>
              Waiting for admin approval to move to{" "}
              <b>{pending.toPostalCode}</b>
              {pending.toFranchiseName ? ` (${pending.toFranchiseName})` : ""}.
              Your area stays <b>{postalCode ?? "the same"}</b> until then.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              cancelMutation.mutate();
            }}
            disabled={cancelMutation.isPending}
            className="flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            <XCircle size={13} /> Cancel request
          </button>
        </div>
      )}

      {rejected && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
          Your last request for <b>{rejected.toPostalCode}</b> was not approved
          {rejected.rejectionReason ? `: ${rejected.rejectionReason}` : "."}
        </p>
      )}

      {!pending && (
        <div className="space-y-2">
          <label
            htmlFor="new-work-pincode"
            className="text-xs font-bold text-slate-600"
          >
            Ask to move to a new pincode
          </label>
          <div className="flex gap-2">
            <input
              id="new-work-pincode"
              value={value}
              inputMode="numeric"
              maxLength={6}
              placeholder="6-digit pincode"
              onChange={(e) => {
                setValue(e.target.value.replace(/\D/g, ""));
                setError("");
              }}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-orange-400"
            />
            <button
              type="button"
              onClick={submit}
              disabled={requestMutation.isPending}
              className="flex shrink-0 items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              <Send size={14} />
              {requestMutation.isPending ? "Sending…" : "Request change"}
            </button>
          </div>
          {error && <p className="text-xs text-rose-600">{error}</p>}
        </div>
      )}
    </div>
  );
};

export default WorkAreaCard;
