import { rpc } from "@shared/lib/rpc";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, TriangleAlert } from "lucide-react";
import { useState } from "react";

type Owed = {
  kind: "partner" | "franchise";
  id: string;
  name: string;
  balance: string;
};

function SettleRow({ row }: { row: Owed }) {
  const queryClient = useQueryClient();
  const owed = row.balance.replace("-", "");
  const [amount, setAmount] = useState(owed);
  const [note, setNote] = useState("");

  const settle = useMutation(
    rpc.balanceAdjustments.settle.mutationOptions({
      meta: { successMessage: "Balance settled" },
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: rpc.balanceAdjustments.key() });
      },
    })
  );
  const run = (kind: "recovery" | "write_off") => {
    settle.mutate({
      ...(row.kind === "partner" ? { partnerId: row.id } : { franchiseId: row.id }),
      kind,
      amount,
      note: note.trim() === "" ? undefined : note.trim(),
    });
  };

  return (
    <tr className="align-top hover:bg-slate-50/60">
      <td className="px-6 py-4">
        <span className="block font-semibold text-slate-800">{row.name}</span>
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{row.kind}</span>
      </td>
      <td className="px-4 py-4 font-extrabold tabular-nums text-rose-600">−₹{owed}</td>
      <td className="px-4 py-4">
        <div className="flex flex-wrap items-center justify-end gap-2">
          <input
            value={amount}
            inputMode="decimal"
            aria-label="Amount"
            onChange={(e) => {
              setAmount(e.target.value);
            }}
            className="w-24 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs tabular-nums focus:border-[#ff8c00] focus:outline-none"
          />
          <input
            value={note}
            placeholder="Note (UTR, reason)"
            aria-label="Note"
            onChange={(e) => {
              setNote(e.target.value);
            }}
            className="w-44 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs focus:border-[#ff8c00] focus:outline-none"
          />
          <button
            type="button"
            disabled={settle.isPending}
            onClick={() => {
              run("recovery");
            }}
            title="The money was collected back from them"
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            Recovered
          </button>
          <button
            type="button"
            disabled={settle.isPending}
            onClick={() => {
              run("write_off");
            }}
            title="We absorb the loss"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
          >
            Write off
          </button>
        </div>
      </td>
    </tr>
  );
}

// A refund that came after the payout leaves the partner / franchise below zero.
// The next earning pays it back by itself; here the admin can close it sooner.
export default function NegativeBalancesSection() {
  const owed = useQuery(rpc.balanceAdjustments.negativeBalances.queryOptions());
  const history = useQuery(rpc.balanceAdjustments.history.queryOptions());

  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-4">
        <TriangleAlert className="h-4 w-4 text-[#ff8c00]" />
        <p className="text-sm font-bold text-slate-800">Negative Balances</p>
        {owed.data !== undefined && (
          <span className="rounded-full border border-orange-200/80 bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#e67300]">
            {owed.data.length}
          </span>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-6 py-3">Who</th>
              <th className="px-4 py-3">Owes</th>
              <th className="px-4 py-3 text-right">Settle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {owed.isLoading && (
              <tr>
                <td colSpan={3} className="py-10 text-center text-slate-400">
                  <Loader2 size={18} className="mx-auto animate-spin" />
                </td>
              </tr>
            )}
            {owed.isError && (
              <tr>
                <td colSpan={3} className="px-6 py-6 text-center text-sm font-semibold text-rose-600">
                  {owed.error.message}
                </td>
              </tr>
            )}
            {owed.data?.length === 0 && (
              <tr>
                <td colSpan={3} className="py-10 text-center text-xs font-semibold text-slate-400">
                  Nobody owes anything. Their next earnings cover refunds on their own.
                </td>
              </tr>
            )}
            {owed.data?.map((row) => (
              <SettleRow key={`${row.kind}-${row.id}`} row={row} />
            ))}
          </tbody>
        </table>
      </div>
      {history.data !== undefined && history.data.length > 0 && (
        <div className="border-t border-slate-100 px-6 py-4">
          <p className="pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Recently settled</p>
          <ul className="space-y-1 text-xs text-slate-600">
            {history.data.slice(0, 5).map((h) => (
              <li key={h.id}>
                <span className="font-semibold text-slate-800">{h.name}</span> · ₹{h.amount} ·{" "}
                {h.kind === "recovery" ? "recovered" : "written off"}
                {h.note !== null && <span className="text-slate-400"> · {h.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
