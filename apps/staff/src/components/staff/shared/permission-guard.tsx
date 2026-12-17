import type { StaffPermission } from "@repo/shared/enums";
import { Link } from "@tanstack/react-router";
import { Loader2, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useStaffContext } from "@/hooks/use-staff-context";

type Props = {
  required: StaffPermission[];
  title: string;
  description: string;
  children: ReactNode;
};

export function StaffPermissionGuard({
  required,
  title,
  description,
  children,
}: Props) {
  const { isLoading, hasPermission } = useStaffContext();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-slate-400">
        <Loader2 className="mb-2 h-6 w-6 animate-spin text-[#ff8c00]" />
        <span className="text-xs font-medium">Checking permissions...</span>
      </div>
    );
  }

  if (!hasPermission(...required)) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white px-6 py-16 text-center shadow-sm">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-[#ff8c00] ring-1 ring-amber-200/80">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-base font-bold text-slate-900">{title}</h2>
        <p className="mt-1 max-w-md text-xs font-medium text-slate-500">
          {description}
        </p>
        <Link
          to="/"
          className="mt-5 rounded-xl bg-[#ff8c00] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#e67e00]"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
