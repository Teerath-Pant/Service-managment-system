import { formatStatValue } from "@shared/lib/format-stat-value";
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
    watermark: string;
    accentBar: string;
  }
> = {
  orange: {
    watermark: "text-orange-500/[0.07]",
    accentBar: "from-[#ff8c00] to-amber-400",
  },
  blue: {
    watermark: "text-blue-600/[0.06]",
    accentBar: "from-blue-500 to-sky-400",
  },
  indigo: {
    watermark: "text-indigo-600/[0.06]",
    accentBar: "from-indigo-500 to-violet-400",
  },
  emerald: {
    watermark: "text-emerald-600/[0.06]",
    accentBar: "from-emerald-500 to-teal-400",
  },
  amber: {
    watermark: "text-amber-500/[0.08]",
    accentBar: "from-amber-500 to-yellow-400",
  },
  rose: {
    watermark: "text-rose-600/[0.06]",
    accentBar: "from-rose-500 to-pink-400",
  },
  slate: {
    watermark: "text-slate-600/[0.05]",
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
  badge,
  icon: Icon,
  tone = "orange",
  featured = false,
  to,
  search,
}: StatCardProps) {
  const styles = TONE_MAP[tone];
  const { display: displayValue, textClass } = formatStatValue(
    value,
    featured,
  );

  const content = featured ? (
    <div className="group relative overflow-hidden rounded-2xl bg-linear-to-br from-[#ff8c00] via-orange-500 to-amber-500 p-5 text-white shadow-[0_10px_28px_-10px_rgba(249,115,22,0.55)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-10px_rgba(249,115,22,0.65)]">
      <Icon
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-5 -right-5 h-32 w-32 -rotate-12 text-white/15 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6"
        strokeWidth={1.5}
      />
      <div className="relative z-10 min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-white/85">
          {label}
        </p>
        <p
          className={`mt-2 wrap-anywhere leading-tight font-extrabold tracking-tight tabular-nums ${textClass}`}
        >
          {displayValue}
        </p>
        {badge !== undefined && (
          <p className="mt-1.5 text-xs font-medium text-white/85">{badge}</p>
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

      <div className="relative z-10 min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {label}
        </p>
        <p
          className={`mt-2 wrap-anywhere leading-tight font-extrabold tracking-tight text-slate-900 tabular-nums ${textClass}`}
        >
          {displayValue}
        </p>
        {badge !== undefined && (
          <p className="mt-1.5 text-xs font-medium text-slate-500">{badge}</p>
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
