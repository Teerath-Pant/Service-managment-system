import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Percent } from "lucide-react";
import { rpc } from "@shared/lib/rpc";

// The one place the commission is set. It applies to every partner, now and
// for new sign-ups, on jobs completed from here on.
export function PlatformCommission() {
  const queryClient = useQueryClient();
  const [value, setValue] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const current = useQuery(rpc.partners.profile.getCommission.queryOptions());
  const saved = current.data?.commissionPercentage;
  const shown = value ?? saved ?? "";

  const save = useMutation(
    rpc.partners.profile.setCommission.mutationOptions({
      meta: { successMessage: "Partner share updated" },
      onSuccess: async () => {
        setValue(null);
        setConfirming(false);
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.profile.key(),
        });
      },
    }),
  );

  return (
    <div className="relative overflow-hidden rounded-2xl border border-orange-200/80 bg-linear-to-r from-orange-50/90 via-amber-50/50 to-white px-4 py-3.5">
      <Percent
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-4 -right-3 h-20 w-20 -rotate-12 text-orange-500/[0.08]"
      />
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#ff8c00] ring-1 ring-orange-200/80 shadow-xs">
            <Percent size={16} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-800">
                Partner Share (global)
              </span>
              <span className="rounded-full border border-orange-200 bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#e67300]">
                Global
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500">
              Partner's share of every completed job. A franchise's own share (if set) wins. Earlier jobs keep their original rate.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs focus-within:border-[#ff8c00]">
            <input
              value={shown}
              inputMode="decimal"
              aria-label="Partner share percent"
              onChange={(event) => {
                setValue(event.target.value);
                setConfirming(false);
              }}
              className="w-18 bg-transparent px-3 py-1.5 text-sm font-bold text-slate-800 focus:outline-none tabular-nums"
            />
            <span className="border-l border-slate-100 bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-500">
              %
            </span>
          </div>
          {confirming ? (
            <>
              <button
                type="button"
                disabled={save.isPending}
                onClick={() => {
                  save.mutate({ commissionPercentage: shown });
                }}
                className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {save.isPending ? "Saving…" : `Confirm ${shown}%`}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirming(false);
                }}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={save.isPending || shown === "" || shown === saved}
              onClick={() => {
                setConfirming(true);
              }}
              className="rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#e67e00] disabled:opacity-50"
            >
              Save Share
            </button>
          )}
        </div>
      </div>
      {save.isError && (
        <p className="relative z-10 mt-2 text-xs font-semibold text-rose-600">
          {save.error.message}
        </p>
      )}
    </div>
  );
}
