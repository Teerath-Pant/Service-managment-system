import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Percent } from "lucide-react";
import { rpc } from "@shared/lib/rpc";

// The one place the commission is set. It applies to every partner, now and
// for new sign-ups, on jobs completed from here on.
export function PlatformCommission() {
  const queryClient = useQueryClient();
  const [value, setValue] = useState<string | null>(null);
  const current = useQuery(rpc.partners.profile.getCommission.queryOptions());
  const saved = current.data?.commissionPercentage;
  const shown = value ?? saved ?? "";

  const save = useMutation(
    rpc.partners.profile.setCommission.mutationOptions({
      meta: { successMessage: "Commission updated for all partners" },
      onSuccess: async () => {
        setValue(null);
        await queryClient.invalidateQueries({
          queryKey: rpc.partners.profile.key(),
        });
      },
    }),
  );

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-orange-100 bg-orange-50/50 px-3 py-2.5">
      <Percent size={15} className="text-[#ff8c00]" />
      <span className="text-sm font-semibold text-slate-700">
        Platform commission
      </span>
      <input
        value={shown}
        inputMode="decimal"
        aria-label="Commission percent"
        onChange={(event) => {
          setValue(event.target.value);
        }}
        className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm"
      />
      <span className="text-sm text-slate-500">%</span>
      <button
        type="button"
        disabled={save.isPending || shown === "" || shown === saved}
        onClick={() => {
          if (
            window.confirm(
              `Set ${shown}% commission for all partners? It applies to jobs completed from now on.`,
            )
          ) {
            save.mutate({ commissionPercentage: shown });
          }
        }}
        className="rounded-lg bg-[#ff8f00] px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
      >
        Save
      </button>
      <span className="text-[11px] text-slate-400">
        Same for every partner. Earlier jobs keep the rate they were paid at.
      </span>
      {save.isError && (
        <p className="w-full text-[11px] font-semibold text-red-600">
          {save.error.message}
        </p>
      )}
    </div>
  );
}
