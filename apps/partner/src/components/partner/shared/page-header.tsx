import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { LottieBadge } from "./lottie-state";

type PartnerPageHeaderProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  lottie?: object | string;
  badge?: ReactNode;
  actions?: ReactNode;
};

export function PartnerPageHeader({
  title,
  description,
  icon: Icon,
  lottie,
  badge,
  actions,
}: PartnerPageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-68 flex-1 space-y-1.5">
        <div className="flex items-start gap-3.5 sm:items-center">
          {lottie === undefined ? (
            Icon !== undefined && (
              <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70 shadow-xs sm:flex">
                <Icon className="h-5 w-5" strokeWidth={2.2} />
              </div>
            )
          ) : (
            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-50/70 ring-1 ring-orange-200/70 shadow-xs sm:flex">
              <LottieBadge animationData={lottie} className="h-11 w-11" />
            </div>
          )}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[26px]">
                {title}
              </h1>
              {badge}
            </div>
            {description !== undefined && (
              <p className="mt-0.5 text-sm font-medium text-slate-500">
                {description}
              </p>
            )}
          </div>
        </div>
      </div>

      {actions !== undefined && (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">
          {actions}
        </div>
      )}
    </div>
  );
}
