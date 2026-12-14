import { pollEvery } from "@shared/lib/smart-polling";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, PieChart } from "lucide-react";
import { rpc } from "@shared/lib/rpc";

function formatShortRupee(amount: number) {
  if (amount >= 100_000) {
    return `₹${(amount / 100_000).toFixed(1)}L`;
  }
  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}k`;
  }
  return `₹${Math.round(amount)}`;
}

function BookingsDonutChart() {
  const { data } = useQuery(
    rpc.dashboard.getAdminStats.queryOptions({ refetchInterval: pollEvery(30_000) }),
  );
  const [hovered, setHovered] = useState<string | null>(null);

  const pending = data?.pendingBookings ?? 0;
  const active = data?.activeBookings ?? 0;
  const completed = data?.completedBookings ?? 0;
  const total = pending + active + completed;

  const segments = [
    {
      key: "pending",
      label: "Pending",
      value: pending,
      color: "#f59e0b",
      barClass: "bg-amber-500",
      dotClass: "bg-amber-500",
    },
    {
      key: "active",
      label: "Active",
      value: active,
      color: "#ff8c00",
      barClass: "bg-[#ff8c00]",
      dotClass: "bg-[#ff8c00]",
    },
    {
      key: "completed",
      label: "Completed",
      value: completed,
      color: "#10b981",
      barClass: "bg-emerald-500",
      dotClass: "bg-emerald-500",
    },
  ];

  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const arcs: {
    key: string;
    label: string;
    value: number;
    color: string;
    dashLength: number;
    dashOffset: number;
  }[] = [];
  let usedFraction = 0;
  for (const seg of segments) {
    const fraction = total > 0 ? seg.value / total : 0;
    arcs.push({
      key: seg.key,
      label: seg.label,
      value: seg.value,
      color: seg.color,
      dashLength: fraction * circumference,
      dashOffset: -usedFraction * circumference,
    });
    usedFraction += fraction;
  }

  const activeSegment = segments.find((s) => s.key === hovered);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <PieChart
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 -bottom-5 h-28 w-28 -rotate-12 text-orange-500/[0.04]"
      />
      <div className="relative z-10 flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70">
            <PieChart className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Booking Pipeline
            </h2>
            <p className="text-xs font-medium text-slate-400">
              Share across pending, active &amp; completed orders
            </p>
          </div>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 tabular-nums">
          {total} tracked
        </span>
      </div>

      <div className="relative z-10 mt-6 grid grid-cols-1 items-center gap-6 sm:grid-cols-12">
        <div className="flex justify-center sm:col-span-5">
          <div className="relative flex h-40 w-40 items-center justify-center">
            <svg
              viewBox="0 0 144 144"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label="Booking pipeline distribution chart"
            >
              <circle
                cx="72"
                cy="72"
                r={radius}
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="16"
              />
              {total > 0 &&
                arcs.map((arc) => (
                  <circle
                    key={arc.key}
                    cx="72"
                    cy="72"
                    r={radius}
                    fill="none"
                    stroke={arc.color}
                    strokeWidth={hovered === arc.key ? "20" : "16"}
                    strokeDasharray={`${arc.dashLength} ${circumference}`}
                    strokeDashoffset={arc.dashOffset}
                    strokeLinecap="butt"
                    className="cursor-pointer transition-all duration-300"
                    onMouseEnter={() => {
                      setHovered(arc.key);
                    }}
                    onMouseLeave={() => {
                      setHovered(null);
                    }}
                  />
                ))}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {activeSegment ? activeSegment.label : "Total"}
              </span>
              <span className="mt-0.5 text-2xl font-extrabold text-slate-900 tabular-nums">
                {activeSegment ? activeSegment.value : total}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-4 sm:col-span-7">
          {segments.map((seg) => {
            const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
            return (
              <div
                key={seg.key}
                onMouseEnter={() => {
                  setHovered(seg.key);
                }}
                onMouseLeave={() => {
                  setHovered(null);
                }}
                className="space-y-1.5 rounded-xl p-1.5 transition-colors hover:bg-slate-50"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 font-bold text-slate-700">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${seg.dotClass}`}
                    />
                    {seg.label}
                  </span>
                  <span className="font-bold text-slate-800 tabular-nums">
                    {seg.value}{" "}
                    <span className="font-semibold text-slate-400">
                      ({pct}%)
                    </span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${seg.barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function WalletFlowBarChart() {
  const { data } = useQuery(
    rpc.adminWallet.summary.queryOptions({ refetchInterval: pollEvery(30_000) }),
  );
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const items = [
    {
      key: "received",
      label: "Received",
      amount: Number(data?.totalReceived ?? 0),
      color: "from-emerald-500 to-teal-400",
      badge: "Inflow",
    },
    {
      key: "commission",
      label: "Commission",
      amount: Number(data?.commissionEarned ?? 0),
      color: "from-indigo-500 to-violet-400",
      badge: "Earned",
    },
    {
      key: "paid",
      label: "Paid Pros",
      amount: Number(data?.paidToPartners ?? 0),
      color: "from-blue-500 to-sky-400",
      badge: "Settled",
    },
    {
      key: "owed",
      label: "Owed Pros",
      amount: Number(data?.owedToPartners ?? 0),
      color: "from-amber-500 to-yellow-400",
      badge: "Payable",
    },
    {
      key: "hand",
      label: "In Hand",
      amount: Number(data?.moneyInHand ?? 0),
      color: "from-[#ff8c00] to-orange-400",
      badge: "Balance",
    },
  ];

  const maxAmount = Math.max(1, ...items.map((i) => i.amount));
  const activeBar = items.find((i) => i.key === hoveredKey);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
      <BarChart3
        aria-hidden="true"
        className="pointer-events-none absolute -right-5 -bottom-5 h-28 w-28 -rotate-12 text-indigo-500/[0.04]"
      />
      <div className="relative z-10 flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70">
            <BarChart3 className="h-4.5 w-4.5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Financial &amp; Payout Flow
            </h2>
            <p className="text-xs font-medium text-slate-400">
              Collections, partner payouts &amp; platform balance
            </p>
          </div>
        </div>
        <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 tabular-nums">
          {activeBar
            ? `${activeBar.label}: ₹${activeBar.amount.toFixed(2)}`
            : `${data?.paymentCount ?? 0} payments`}
        </span>
      </div>

      <div className="relative z-10 mt-6">
        <div className="relative flex h-44 items-end justify-between gap-3 border-b border-slate-200/80 px-2 pb-1">
          {/* Subtle horizontal guidelines */}
          <div className="pointer-events-none absolute inset-x-0 top-0 bottom-1 flex flex-col justify-between">
            <div className="border-t border-dashed border-slate-100" />
            <div className="border-t border-dashed border-slate-100" />
            <div className="border-t border-dashed border-slate-100" />
            <div />
          </div>

          {items.map((item) => {
            const pct =
              item.amount <= 0
                ? 4
                : Math.max(10, Math.round((item.amount / maxAmount) * 100));
            return (
              <div
                key={item.key}
                onMouseEnter={() => {
                  setHoveredKey(item.key);
                }}
                onMouseLeave={() => {
                  setHoveredKey(null);
                }}
                className="relative z-10 flex h-full flex-1 flex-col items-center justify-end gap-1.5"
              >
                <span className="text-[11px] font-bold text-slate-700 tabular-nums">
                  {formatShortRupee(item.amount)}
                </span>
                <div className="flex h-32 w-full max-w-12 items-end justify-center">
                  <div
                    className={`w-full rounded-t-xl bg-linear-to-t ${item.color} transition-all duration-500 ${
                      hoveredKey === item.key
                        ? "opacity-100 shadow-md scale-x-105"
                        : "opacity-90"
                    }`}
                    style={{ height: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-3 px-2">
          {items.map((item) => (
            <div key={item.key} className="flex-1 text-center">
              <p className="truncate text-[11px] font-bold text-slate-700">
                {item.label}
              </p>
              <p className="text-[10px] font-medium text-slate-400">
                {item.badge}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function DashboardCharts() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <BookingsDonutChart />
      <WalletFlowBarChart />
    </div>
  );
}
