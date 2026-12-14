import { Link } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type StatCardTone =
  | "orange"
  | "blue"
  | "indigo"
  | "emerald"
  | "amber"
  | "rose"
  | "slate";

const TONE_MAP: Record<
  StatCardTone,
  {
    iconBox: string;
    watermark: string;
    badge: string;
    accentBar: string;
  }
> = {
  orange: {
    iconBox: "bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70",
    watermark: "text-orange-500/[0.07]",
    badge: "bg-orange-50 text-orange-700 border-orange-200/70",
    accentBar: "from-[#ff8c00] to-amber-400",
  },
  blue: {
    iconBox: "bg-blue-50 text-blue-600 ring-1 ring-blue-200/70",
    watermark: "text-blue-600/[0.06]",
    badge: "bg-blue-50 text-blue-700 border-blue-200/70",
    accentBar: "from-blue-500 to-sky-400",
  },
  indigo: {
    iconBox: "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-200/70",
    watermark: "text-indigo-600/[0.06]",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200/70",
    accentBar: "from-indigo-500 to-violet-400",
  },
  emerald: {
    iconBox: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    watermark: "text-emerald-600/[0.06]",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    accentBar: "from-emerald-500 to-teal-400",
  },
  amber: {
    iconBox: "bg-amber-50 text-amber-600 ring-1 ring-amber-200/70",
    watermark: "text-amber-500/[0.08]",
    badge: "bg-amber-50 text-amber-700 border-amber-200/70",
    accentBar: "from-amber-500 to-yellow-400",
  },
  rose: {
    iconBox: "bg-rose-50 text-rose-600 ring-1 ring-rose-200/70",
    watermark: "text-rose-600/[0.06]",
    badge: "bg-rose-50 text-rose-700 border-rose-200/70",
    accentBar: "from-rose-500 to-pink-400",
  },
  slate: {
    iconBox: "bg-slate-100 text-slate-600 ring-1 ring-slate-200/80",
    watermark: "text-slate-600/[0.05]",
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    accentBar: "from-slate-500 to-slate-400",
  },
};

type StatCardProps = {
  label: string;
  value: ReactNode;
  note?: string;
  badge?: string;
  icon: LucideIcon;
  tone?: StatCardTone;
  featured?: boolean;
  to?: LinkProps["to"];
  search?: Record<string, string | undefined>;
};

export function StatCard({
  label,
  value,
  note,
  badge,
  icon: Icon,
  tone = "orange",
  featured = false,
  to,
  search,
}: StatCardProps) {
  const styles = TONE_MAP[tone];

  const content = featured ? (
    <div className="group relative overflow-hidden rounded-2xl bg-linear-to-br from-[#ff8c00] via-orange-500 to-amber-500 p-5 text-white shadow-[0_10px_28px_-10px_rgba(249,115,22,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-10px_rgba(249,115,22,0.65)]">
      <Icon
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-5 -right-5 h-32 w-32 -rotate-12 text-white/15 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6"
        strokeWidth={1.5}
      />
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/18 ring-1 ring-white/25 backdrop-blur-xs">
          <Icon className="h-5 w-5 text-white" strokeWidth={2.2} />
        </div>
        {badge !== undefined && (
          <span className="rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-xs">
            {badge}
          </span>
        )}
      </div>
      <div className="relative z-10 mt-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-white/85">
          {label}
        </p>
        <p className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums">
          {value}
        </p>
        {note !== undefined && (
          <p className="mt-1.5 text-xs font-medium text-white/85">{note}</p>
        )}
      </div>
    </div>
  ) : (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300/90 hover:shadow-[0_10px_24px_-12px_rgba(15,23,42,0.12)]">
      <div
        className={`absolute inset-x-0 top-0 h-0.5 bg-linear-to-r ${styles.accentBar} opacity-75`}
      />
      <Icon
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-5 -right-5 h-28 w-28 -rotate-12 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6 ${styles.watermark}`}
        strokeWidth={1.4}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${styles.iconBox}`}
        >
          <Icon className="h-5 w-5" strokeWidth={2.1} />
        </div>
        {badge !== undefined && (
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${styles.badge}`}
          >
            {badge}
          </span>
        )}
      </div>

      <div className="relative z-10 mt-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 tabular-nums">
          {value}
        </p>
        {note !== undefined && (
          <p className="mt-1.5 text-xs font-medium text-slate-500">{note}</p>
        )}
      </div>
    </div>
  );

  if (to !== undefined) {
    return (
      <Link
        to={to}
        search={search}
        className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8c00]/40"
      >
        {content}
      </Link>
    );
  }

  return content;
}
