import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: string;
  icon?: LucideIcon;
  badge?: ReactNode;
  breadcrumb?: ReactNode;
  actions?: ReactNode;
};

export function PageHeader({
  title,
  description,
  icon: Icon,
  badge,
  breadcrumb,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-68 flex-1 space-y-1.5">
        {breadcrumb !== undefined && (
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
            {breadcrumb}
          </div>
        )}
        <div className="flex items-start gap-3.5 sm:items-center">
          {Icon !== undefined && (
            <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-[#ff8c00] ring-1 ring-orange-200/70 shadow-xs sm:flex">
              <Icon className="h-5 w-5" strokeWidth={2.2} />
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
